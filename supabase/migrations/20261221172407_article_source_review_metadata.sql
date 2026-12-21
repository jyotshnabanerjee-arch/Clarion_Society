-- Add editorial metadata and enforce source-quality requirements at the database boundary.

alter table public.articles
  add column if not exists jurisdiction text not null default 'Unspecified',
  add column if not exists last_checked_at date;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.articles'::regclass
      and conname = 'articles_jurisdiction_length_check'
  ) then
    alter table public.articles
      add constraint articles_jurisdiction_length_check
      check (char_length(btrim(jurisdiction)) between 2 and 100);
  end if;
end;
$$;

create or replace function public.validate_article_sources()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  source_item jsonb;
  source_url text;
begin
  if jsonb_typeof(new.sources) is distinct from 'array' then
    raise exception 'Article sources must be a JSON array.';
  end if;

  if jsonb_array_length(new.sources) > 20 or pg_column_size(new.sources) > 65536 then
    raise exception 'Article sources exceed the allowed size.';
  end if;

  for source_item in
    select value from jsonb_array_elements(new.sources) as source_rows(value)
  loop
    if jsonb_typeof(source_item) is distinct from 'object' then
      raise exception 'Each article source must be an object containing a URL.';
    end if;

    source_url := source_item ->> 'url';
    if source_url is null
      or char_length(source_url) > 2048
      or source_url !~* '^https?://[[:alnum:]][^[:space:]]*$'
    then
      raise exception 'Each article source must use a valid HTTP or HTTPS URL.';
    end if;
  end loop;

  return new;
end;
$$;

revoke all on function public.validate_article_sources() from public, anon, authenticated;

drop trigger if exists validate_article_sources on public.articles;
create trigger validate_article_sources
before insert or update of sources on public.articles
for each row execute function public.validate_article_sources();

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
    or new.jurisdiction is distinct from old.jurisdiction
    or new.last_checked_at is distinct from old.last_checked_at
  ) then
    new.content_version := old.content_version + 1;
    if old.status = 'published' then
      new.status := 'in_review';
      new.published_at := null;
    end if;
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
