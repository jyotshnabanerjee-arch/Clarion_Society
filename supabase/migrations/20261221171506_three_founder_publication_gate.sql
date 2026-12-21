-- Three-founder approval gate for every exact article version.
alter table public.articles
  add column if not exists content_version integer not null default 1
  check (content_version > 0);

alter table public.publication_approvals
  add column if not exists article_version integer not null default 1
  check (article_version > 0);

alter table public.publication_approvals
  drop constraint if exists publication_approvals_article_id_founder_id_key;

alter table public.publication_approvals
  add constraint publication_approvals_article_founder_version_key
  unique (article_id, founder_id, article_version);

create index if not exists publication_approvals_article_version_idx
  on public.publication_approvals(article_id, article_version, decision);

-- Founders create articles directly into the review queue; ordinary members and editors can only submit drafts.
drop policy if exists "Members submit draft articles" on public.articles;
create policy "Members submit drafts and founders create review articles"
  on public.articles for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      (
        status = 'draft'
        and exists (
          select 1 from public.profiles p
          where p.id = (select auth.uid())
            and p.role in ('member','editor','founder')
        )
      )
      or
      (
        status = 'in_review'
        and exists (
          select 1 from public.profiles p
          where p.id = (select auth.uid())
            and p.role = 'founder'
        )
      )
    )
  );

drop policy if exists "Founders can revise their own publication decisions" on public.publication_approvals;
create policy "Founders can revise their own publication decisions"
  on public.publication_approvals for update to authenticated
  using (
    founder_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'founder')
  )
  with check (
    founder_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'founder')
  );

grant update on public.publication_approvals to authenticated;

-- Prevent a founder from voting on an old or future article version.
create or replace function public.validate_publication_approval_version()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  current_version integer;
begin
  select a.content_version into current_version
  from public.articles a
  where a.id = new.article_id;

  if current_version is null or new.article_version <> current_version then
    raise exception 'Approval must apply to the current article version.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_publication_approval_version on public.publication_approvals;
create trigger validate_publication_approval_version
before insert or update on public.publication_approvals
for each row execute function public.validate_publication_approval_version();

revoke all on function public.validate_publication_approval_version() from public, anon;

-- This narrowly scoped trigger checks all founder records despite profiles/approvals RLS.
create or replace function public.enforce_three_founder_publication_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  founder_total integer;
  approval_total integer;
begin
  if tg_op = 'UPDATE' and (
    new.title is distinct from old.title
    or new.slug is distinct from old.slug
    or new.summary is distinct from old.summary
    or new.body is distinct from old.body
    or new.section is distinct from old.section
    or new.sources is distinct from old.sources
  ) then
    new.content_version := old.content_version + 1;
    if old.status = 'published' then
      new.status := 'in_review';
      new.published_at := null;
    end if;
  end if;

  if new.status = 'published' then
    select count(*) into founder_total
    from public.profiles p
    where p.role = 'founder';

    select count(distinct pa.founder_id) into approval_total
    from public.publication_approvals pa
    join public.profiles p on p.id = pa.founder_id
    where pa.article_id = new.id
      and pa.article_version = new.content_version
      and pa.decision = 'approve'
      and p.role = 'founder';

    if founder_total <> 3 or approval_total <> 3 then
      raise exception 'Publication requires approval from all three founders for the current article version. Founders: %, approvals: %.',
        founder_total, approval_total;
    end if;

    if new.published_at is null then
      new.published_at := now();
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_three_founder_publication_gate on public.articles;
create trigger enforce_three_founder_publication_gate
before insert or update on public.articles
for each row execute function public.enforce_three_founder_publication_gate();

revoke all on function public.enforce_three_founder_publication_gate() from public, anon, authenticated;
