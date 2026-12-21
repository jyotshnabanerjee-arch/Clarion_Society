-- Clarion audit hardening and unanimous Library publication workflow.

alter default privileges for role supabase_admin in schema public revoke all on tables from anon,authenticated;
alter default privileges for role supabase_admin in schema public revoke all on sequences from anon,authenticated;
alter default privileges for role supabase_admin in schema public revoke all on functions from public,anon,authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon,authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon,authenticated;
alter default privileges for role postgres in schema public revoke all on functions from public,anon,authenticated;

revoke all on public.profiles from public,anon;
revoke insert,update,delete,truncate,references,trigger on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update(display_name) on public.profiles to authenticated;

drop policy if exists "Members create submissions" on public.submissions;
create policy "Members create pending submissions" on public.submissions for insert to authenticated
with check (author_id=(select auth.uid()) and status='submitted' and reviewer_notes is null
and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('member','editor','founder')));

drop policy if exists "Members participate in moot court" on public.moot_submissions;
create policy "Members submit arguments to published moot cases" on public.moot_submissions for insert to authenticated
with check (author_id=(select auth.uid()) and status='submitted'
and char_length(btrim(memorial)) between 20 and 20000
and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('member','editor','founder'))
and exists(select 1 from public.moot_cases mc where mc.id=case_id and mc.status='published'));

revoke update on public.moot_submissions from authenticated;
grant update(status) on public.moot_submissions to authenticated;
drop policy if exists "Editors review moot submissions" on public.moot_submissions;
create policy "Editors review moot submissions" on public.moot_submissions for update to authenticated
using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')))
with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.articles'::regclass and conname='articles_content_bounds_check') then
  alter table public.articles add constraint articles_content_bounds_check check(char_length(btrim(title)) between 3 and 160 and char_length(slug) between 1 and 200 and char_length(summary)<=500 and char_length(body)<=30000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.submissions'::regclass and conname='submissions_content_bounds_check') then
  alter table public.submissions add constraint submissions_content_bounds_check check(char_length(btrim(title)) between 3 and 160 and char_length(abstract)<=1000 and char_length(btrim(content)) between 20 and 30000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.forum_posts'::regclass and conname='forum_posts_content_bounds_check') then
  alter table public.forum_posts add constraint forum_posts_content_bounds_check check(char_length(btrim(title)) between 3 and 140 and char_length(btrim(body)) between 10 and 5000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.moot_cases'::regclass and conname='moot_cases_content_bounds_check') then
  alter table public.moot_cases add constraint moot_cases_content_bounds_check check(char_length(btrim(title)) between 3 and 160 and char_length(btrim(summary)) between 3 and 500 and char_length(btrim(problem)) between 20 and 30000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.moot_submissions'::regclass and conname='moot_submissions_memorial_bounds_check') then
  alter table public.moot_submissions add constraint moot_submissions_memorial_bounds_check check(char_length(btrim(memorial)) between 20 and 20000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.contact_messages'::regclass and conname='contact_messages_content_bounds_check') then
  alter table public.contact_messages add constraint contact_messages_content_bounds_check check(char_length(btrim(name)) between 1 and 100 and char_length(email) between 5 and 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' and char_length(btrim(subject)) between 3 and 140 and char_length(btrim(message)) between 10 and 3000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.publication_approvals'::regclass and conname='publication_approvals_note_bounds_check') then
  alter table public.publication_approvals add constraint publication_approvals_note_bounds_check check(note is null or char_length(note)<=2000);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.moot_case_approvals'::regclass and conname='moot_case_approvals_note_bounds_check') then
  alter table public.moot_case_approvals add constraint moot_case_approvals_note_bounds_check check(note is null or char_length(note)<=2000);
 end if;
end $$;

create table if not exists private.contact_rate_limits(ip_hash text primary key check(ip_hash ~ '^[0-9a-f]{64}$'),window_started_at timestamptz not null,request_count integer not null check(request_count>0));
alter table private.contact_rate_limits enable row level security;
revoke all on private.contact_rate_limits from public,anon,authenticated,service_role;

create or replace function public.consume_contact_rate_limit(p_ip_hash text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare current_count integer;
begin
 if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then raise exception 'A valid rate-limit key is required.'; end if;
 insert into private.contact_rate_limits as existing(ip_hash,window_started_at,request_count) values(p_ip_hash,now(),1)
 on conflict(ip_hash) do update
 set window_started_at=case when existing.window_started_at<=now()-interval '1 hour' then now() else existing.window_started_at end,
 request_count=case when existing.window_started_at<=now()-interval '1 hour' then 1 else existing.request_count+1 end
 returning request_count into current_count;
 return current_count<=3;
end;
$$;
revoke all on function public.consume_contact_rate_limit(text) from public,anon,authenticated;
grant execute on function public.consume_contact_rate_limit(text) to service_role;

drop policy if exists "Anyone can send contact messages" on public.contact_messages;
revoke insert on public.contact_messages from public,anon,authenticated;
grant insert on public.contact_messages to service_role;

alter table public.library_resources
 add column if not exists content_version integer not null default 1,
 add column if not exists published_at timestamptz;
do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.library_resources'::regclass and conname='library_resources_content_version_check') then
  alter table public.library_resources add constraint library_resources_content_version_check check(content_version>0);
 end if;
end $$;

create table if not exists public.library_resource_approvals(
 id uuid primary key default gen_random_uuid(),
 resource_id uuid not null references public.library_resources(id) on delete cascade,
 founder_id uuid not null references auth.users(id) on delete cascade,
 resource_version integer not null check(resource_version>0),
 decision text not null check(decision in ('approve','request_changes')),
 note text check(note is null or char_length(note)<=2000),
 created_at timestamptz not null default now(),
 unique(resource_id,founder_id,resource_version)
);
create index if not exists library_resource_approvals_version_idx on public.library_resource_approvals(resource_id,resource_version,decision);
alter table public.library_resource_approvals enable row level security;
grant select,insert,update on public.library_resource_approvals to authenticated;
create policy "Founders read Library approvals" on public.library_resource_approvals for select to authenticated
using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Founders record own Library approvals" on public.library_resource_approvals for insert to authenticated
with check(founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Founders revise own Library approvals" on public.library_resource_approvals for update to authenticated
using(founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'))
with check(founder_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create or replace function public.validate_library_resource_approval()
returns trigger language plpgsql security definer set search_path=''
as $$
declare current_version integer;
begin
 if new.founder_id is distinct from (select auth.uid()) then raise exception 'Founders can only record their own Library decision.'; end if;
 if not exists(select 1 from public.profiles p where p.id=new.founder_id and p.role='founder') then raise exception 'Founder access is required to approve a Library resource.'; end if;
 select r.content_version into current_version from public.library_resources r where r.id=new.resource_id;
 if current_version is null or new.resource_version<>current_version then raise exception 'This Library resource has changed. Refresh before recording a decision.'; end if;
 return new;
end;
$$;
revoke all on function public.validate_library_resource_approval() from public,anon,authenticated;
create trigger validate_library_resource_approval before insert or update on public.library_resource_approvals for each row execute function public.validate_library_resource_approval();

create or replace function public.enforce_three_founder_library_gate()
returns trigger language plpgsql security definer set search_path=''
as $$
declare founder_total integer; approval_total integer;
begin
 if tg_op='INSERT' then
  new.content_version:=1; new.published_at:=null; new.status:='draft';
 else
  new.content_version:=old.content_version; new.published_at:=old.published_at;
  if new.title is distinct from old.title or new.description is distinct from old.description
   or new.category is distinct from old.category or new.resource_type is distinct from old.resource_type
   or new.jurisdiction is distinct from old.jurisdiction or new.source_url is distinct from old.source_url
   or new.file_name is distinct from old.file_name or new.mime_type is distinct from old.mime_type
   or new.file_size is distinct from old.file_size or new.storage_path is distinct from old.storage_path
   or new.created_by is distinct from old.created_by then
    new.content_version:=old.content_version+1;
    if old.status='published' then new.status:='draft'; end if;
    new.published_at:=null;
  end if;
 end if;
 if new.status<>'published' then new.published_at:=null; end if;
 if new.status='published' then
  if (select auth.uid()) is null or not exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder') then
   raise exception 'Only a founder can publish a Library resource.';
  end if;
  select count(*) into founder_total from public.profiles p where p.role='founder';
  select count(distinct a.founder_id) into approval_total
  from public.library_resource_approvals a join public.profiles p on p.id=a.founder_id
  where a.resource_id=new.id and a.resource_version=new.content_version and a.decision='approve' and p.role='founder';
  if founder_total<>3 or approval_total<>3 then
   raise exception 'Library publication requires approval from all three founders for the current resource version. Founders: %, approvals: %.',founder_total,approval_total;
  end if;
  if new.published_at is null then new.published_at:=now(); end if;
 end if;
 return new;
end;
$$;
revoke all on function public.enforce_three_founder_library_gate() from public,anon,authenticated;
create trigger enforce_three_founder_library_gate before insert or update on public.library_resources for each row execute function public.enforce_three_founder_library_gate();

drop policy if exists "Editors and founders add library resources" on public.library_resources;
create policy "Editors and founders add Library drafts" on public.library_resources for insert to authenticated
with check(created_by=(select auth.uid()) and status='draft'
and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

revoke all on function public.set_library_resource_updated_at() from public,anon,authenticated;
