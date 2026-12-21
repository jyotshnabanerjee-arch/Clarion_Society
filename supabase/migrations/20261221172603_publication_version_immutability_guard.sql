-- Make the article version and publication timestamp server-controlled.
-- A client cannot reset a version to reuse old founder approvals.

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
  if tg_op = 'INSERT' then
    new.content_version := 1;
    new.published_at := null;
  else
    new.content_version := old.content_version;
    new.published_at := old.published_at;

    if new.title is distinct from old.title
      or new.slug is distinct from old.slug
      or new.summary is distinct from old.summary
      or new.body is distinct from old.body
      or new.section is distinct from old.section
      or new.sources is distinct from old.sources
      or new.jurisdiction is distinct from old.jurisdiction
      or new.last_checked_at is distinct from old.last_checked_at
      or new.author_id is distinct from old.author_id
    then
      new.content_version := old.content_version + 1;
      if old.status = 'published' then
        new.status := 'in_review';
      end if;
      new.published_at := null;
    end if;
  end if;

  if new.status <> 'published' then
    new.published_at := null;
  end if;

  if new.status in ('in_review','published') then
    if new.last_checked_at is null then
      raise exception 'Add the date on which the article sources were last checked.';
    end if;
    if jsonb_typeof(new.sources) is distinct from 'array'
      or jsonb_array_length(new.sources) = 0
    then
      raise exception 'Articles in review or published articles must include at least one source.';
    end if;
    if btrim(new.jurisdiction) = '' or new.jurisdiction = 'Unspecified' then
      raise exception 'Specify the jurisdiction before sending an article for review.';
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

revoke all on function public.enforce_three_founder_publication_gate() from public, anon, authenticated;
