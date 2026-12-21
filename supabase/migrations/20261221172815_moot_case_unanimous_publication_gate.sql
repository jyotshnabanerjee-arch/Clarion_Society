-- Apply the unanimous three-founder approval rule to Moot Court exercises too.

alter table public.moot_cases
  add column if not exists sources jsonb not null default '[]'::jsonb,
  add column if not exists last_checked_at date,
  add column if not exists content_version integer not null default 1,
  add column if not exists published_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.moot_case_approvals (
  id uuid primary key default gen_random_uuid(),
  moot_case_id uuid not null references public.moot_cases(id) on delete cascade,
  founder_id uuid not null references auth.users(id) on delete cascade,
  case_version integer not null,
  decision text not null check (decision in ('approve','request_changes')),
  note text,
  created_at timestamptz not null default now(),
  unique (moot_case_id, founder_id, case_version)
);

create index if not exists moot_case_approvals_case_version_idx
  on public.moot_case_approvals(moot_case_id,case_version,decision);
create index if not exists moot_case_approvals_founder_idx
  on public.moot_case_approvals(founder_id);

alter table public.moot_case_approvals enable row level security;
grant select,insert,update on public.moot_case_approvals to authenticated;

create policy "Founders read moot case approvals"
on public.moot_case_approvals for select to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Founders add own moot case approvals"
on public.moot_case_approvals for insert to authenticated
with check (founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Founders update own moot case approvals"
on public.moot_case_approvals for update to authenticated
using (founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'))
with check (founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create or replace function public.validate_moot_case_approval()
returns trigger language plpgsql security definer set search_path=''
as $$
declare current_version integer;
begin
  if new.founder_id <> (select auth.uid()) then
    raise exception 'Founders can only record their own decision.';
  end if;
  if not exists(select 1 from public.profiles p where p.id=new.founder_id and p.role='founder') then
    raise exception 'Founder access is required to approve a Moot Court exercise.';
  end if;
  select mc.content_version into current_version from public.moot_cases mc where mc.id=new.moot_case_id;
  if current_version is null or new.case_version <> current_version then
    raise exception 'This Moot Court exercise has changed. Refresh before recording a decision.';
  end if;
  return new;
end;
$$;

revoke all on function public.validate_moot_case_approval() from public,anon,authenticated;

create trigger validate_moot_case_approval
before insert or update on public.moot_case_approvals
for each row execute function public.validate_moot_case_approval();

create or replace function public.enforce_three_founder_moot_gate()
returns trigger language plpgsql security definer set search_path=''
as $$
declare founder_total integer; approval_total integer;
begin
  if tg_op='INSERT' then
    new.content_version:=1;
    new.published_at:=null;
  else
    new.content_version:=old.content_version;
    new.published_at:=old.published_at;
    if new.title is distinct from old.title
      or new.summary is distinct from old.summary
      or new.problem is distinct from old.problem
      or new.jurisdiction is distinct from old.jurisdiction
      or new.sources is distinct from old.sources
      or new.last_checked_at is distinct from old.last_checked_at
    then
      new.content_version:=old.content_version+1;
      if old.status='published' then new.status:='draft'; end if;
      new.published_at:=null;
    end if;
  end if;

  if new.status<>'published' then new.published_at:=null; end if;

  if new.status='published' then
    if new.last_checked_at is null or new.last_checked_at>current_date then
      raise exception 'Add a valid date for when the Moot Court sources were last checked.';
    end if;
    if jsonb_typeof(new.sources) is distinct from 'array' or jsonb_array_length(new.sources)=0 then
      raise exception 'Moot Court exercises must include at least one source before publication.';
    end if;
    if btrim(new.jurisdiction)='' then
      raise exception 'Specify the jurisdiction before publication.';
    end if;

    select count(*) into founder_total from public.profiles p where p.role='founder';
    select count(distinct a.founder_id) into approval_total
    from public.moot_case_approvals a
    join public.profiles p on p.id=a.founder_id
    where a.moot_case_id=new.id and a.case_version=new.content_version
      and a.decision='approve' and p.role='founder';

    if founder_total<>3 or approval_total<>3 then
      raise exception 'Moot Court publication requires all three founders to approve the current version. Founders: %, approvals: %.',founder_total,approval_total;
    end if;
    if new.published_at is null then new.published_at:=now(); end if;
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_three_founder_moot_gate() from public,anon,authenticated;

create trigger enforce_three_founder_moot_gate
before insert or update on public.moot_cases
for each row execute function public.enforce_three_founder_moot_gate();

create trigger validate_moot_case_sources
before insert or update of sources on public.moot_cases
for each row execute function public.validate_article_sources();

create trigger moot_cases_touch_updated_at
before update on public.moot_cases
for each row execute function public.touch_community_updated_at();

drop policy if exists "Founders publish moot cases" on public.moot_cases;
create policy "Founders update moot cases"
on public.moot_cases for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
