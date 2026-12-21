-- Close direct client upload/update paths and enforce least-privilege editing.

-- Only the authenticated upload Edge Function (using the server-only service role)
-- may create Library file objects or their catalogue rows.
drop policy if exists "Editors and founders upload Clarion library files" on storage.objects;
drop policy if exists "Editors and founders update Clarion library files" on storage.objects;
drop policy if exists "Editors and founders add Library drafts" on public.library_resources;
revoke insert on public.library_resources from authenticated;
grant insert,select on public.library_resources to service_role;
grant insert,select,delete on storage.objects to service_role;

-- Browser editors may revise catalogue metadata and status, never file ownership,
-- storage paths, file names, MIME declarations, byte counts or server-owned fields.
revoke update on public.library_resources from authenticated;
grant update(title,description,category,resource_type,jurisdiction,source_url,status)
on public.library_resources to authenticated;

do $$
begin
 if not exists(select 1 from pg_constraint where conrelid='public.library_resources'::regclass and conname='library_resources_metadata_integrity_check') then
  alter table public.library_resources add constraint library_resources_metadata_integrity_check check (
   char_length(btrim(title)) between 2 and 140
   and char_length(description)<=600
   and category in ('Constitutional Law','Criminal Law','Civil Law','International Law','Human Rights','Public Policy','Legal Education','Other')
   and resource_type in ('judgment','legislation','article','report','guide','other')
   and jurisdiction in ('India','United Kingdom','International','Comparative','Other')
   and char_length(file_name) between 1 and 180
   and mime_type in ('application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain')
   and file_size between 1 and 20971520
   and storage_path ~ ('^'||created_by::text||'/[^/]+$')
   and (source_url is null or source_url ~* '^https?://[^[:space:]]+$')
  );
 end if;
end $$;

-- Editors and moderators can change workflow state, not rewrite submitted content.
revoke update on public.forum_posts from authenticated;
grant update(status) on public.forum_posts to authenticated;
revoke update on public.submissions from authenticated;
grant update(status,reviewer_notes) on public.submissions to authenticated;
revoke update on public.forum_reports from authenticated;
grant update(status) on public.forum_reports to authenticated;
revoke update on public.community_projects from authenticated;
grant update(status) on public.community_projects to authenticated;
revoke update on public.project_applications from authenticated;
grant update(status) on public.project_applications to authenticated;
revoke update on public.announcements from authenticated;
grant update(status) on public.announcements to authenticated;

-- Article, Moot Court and Library editors may update authored content fields,
-- but author/creator IDs and server-controlled version/timestamp fields are immutable.
revoke update on public.articles from authenticated;
grant update(title,slug,summary,body,sources,jurisdiction,last_checked_at,section,status)
on public.articles to authenticated;

revoke update on public.moot_cases from authenticated;
grant update(title,summary,problem,jurisdiction,sources,last_checked_at,status)
on public.moot_cases to authenticated;

-- Prevent an approval from being moved to a different item/version after it was recorded.
create or replace function public.validate_publication_approval_version()
returns trigger
language plpgsql
set search_path=''
as $$
declare current_version integer;
begin
 if new.founder_id is distinct from (select auth.uid()) then
  raise exception 'Founders can only record their own publication decision.';
 end if;
 if tg_op='UPDATE' and (
   new.article_id is distinct from old.article_id
   or new.founder_id is distinct from old.founder_id
   or new.article_version is distinct from old.article_version
 ) then
  raise exception 'An approval cannot be transferred to another article or version.';
 end if;
 if not exists(select 1 from public.profiles p where p.id=new.founder_id and p.role='founder') then
  raise exception 'Founder access is required to approve an article.';
 end if;
 select a.content_version into current_version from public.articles a where a.id=new.article_id;
 if current_version is null or new.article_version<>current_version then
  raise exception 'Approval must apply to the current article version.';
 end if;
 return new;
end;
$$;
revoke all on function public.validate_publication_approval_version() from public,anon,authenticated;

create or replace function public.validate_moot_case_approval()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
declare current_version integer;
begin
 if new.founder_id is distinct from (select auth.uid()) then
  raise exception 'Founders can only record their own decision.';
 end if;
 if tg_op='UPDATE' and (
   new.moot_case_id is distinct from old.moot_case_id
   or new.founder_id is distinct from old.founder_id
   or new.case_version is distinct from old.case_version
 ) then
  raise exception 'An approval cannot be transferred to another Moot Court exercise or version.';
 end if;
 if not exists(select 1 from public.profiles p where p.id=new.founder_id and p.role='founder') then
  raise exception 'Founder access is required to approve a Moot Court exercise.';
 end if;
 select mc.content_version into current_version from public.moot_cases mc where mc.id=new.moot_case_id;
 if current_version is null or new.case_version<>current_version then
  raise exception 'This Moot Court exercise has changed. Refresh before recording a decision.';
 end if;
 return new;
end;
$$;
revoke all on function public.validate_moot_case_approval() from public,anon,authenticated;

create or replace function public.validate_library_resource_approval()
returns trigger
language plpgsql
security definer
set search_path=''
as $$
declare current_version integer;
begin
 if new.founder_id is distinct from (select auth.uid()) then
  raise exception 'Founders can only record their own Library decision.';
 end if;
 if tg_op='UPDATE' and (
   new.resource_id is distinct from old.resource_id
   or new.founder_id is distinct from old.founder_id
   or new.resource_version is distinct from old.resource_version
 ) then
  raise exception 'An approval cannot be transferred to another Library resource or version.';
 end if;
 if not exists(select 1 from public.profiles p where p.id=new.founder_id and p.role='founder') then
  raise exception 'Founder access is required to approve a Library resource.';
 end if;
 select r.content_version into current_version from public.library_resources r where r.id=new.resource_id;
 if current_version is null or new.resource_version<>current_version then
  raise exception 'This Library resource has changed. Refresh before recording a decision.';
 end if;
 return new;
end;
$$;
revoke all on function public.validate_library_resource_approval() from public,anon,authenticated;
