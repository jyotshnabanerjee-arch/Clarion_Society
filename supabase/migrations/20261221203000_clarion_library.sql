-- Clarion Library: editor-managed document catalogue and private file storage.
-- This migration is intentionally staged in GitHub and is NOT applied to the live Supabase project.

create table if not exists public.library_resources (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 2 and 140),
 description text not null default '' check (char_length(description)<=600),
 category text not null check (char_length(category) between 2 and 80),
 resource_type text not null default 'other' check (resource_type in ('judgment','legislation','article','report','guide','other')),
 jurisdiction text not null default 'India' check (char_length(jurisdiction) between 2 and 60),
 source_url text check (source_url is null or source_url ~* '^https?://[^[:space:]]+
 file_name text not null check (char_length(file_name) between 1 and 180),
 mime_type text not null check (mime_type in ('application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain')),
 file_size bigint not null check (file_size > 0 and file_size <= 20971520),
 storage_path text not null unique,
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create or replace function public.set_library_resource_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $
begin
 new.updated_at = now();
 return new;
end;
$;

drop trigger if exists set_library_resource_updated_at on public.library_resources;
create trigger set_library_resource_updated_at
before update on public.library_resources
for each row execute function public.set_library_resource_updated_at();

create index if not exists library_resources_published_idx on public.library_resources(status,created_at desc);
create index if not exists library_resources_category_idx on public.library_resources(category,resource_type,jurisdiction);

alter table public.library_resources enable row level security;
grant select on public.library_resources to anon, authenticated;
grant insert,update,delete on public.library_resources to authenticated;

create policy "Published library resources are readable" on public.library_resources
 for select to anon,authenticated using (
  status='published'
  or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders add library resources" on public.library_resources
 for insert to authenticated with check (
  created_by=(select auth.uid())
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders update library resources" on public.library_resources
 for update to authenticated using (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 ) with check (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders delete library resources" on public.library_resources
 for delete to authenticated using (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('clarion-library','clarion-library',false,20971520,array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'])
on conflict (id) do update set public=false,file_size_limit=20971520,allowed_mime_types=excluded.allowed_mime_types;

create policy "Clarion library files readable by resource audience" on storage.objects
 for select to anon,authenticated using (
  bucket_id='clarion-library' and (
   exists(select 1 from public.library_resources r where r.storage_path=name and r.status='published')
   or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
  )
 );
create policy "Editors and founders upload Clarion library files" on storage.objects
 for insert to authenticated with check (
  bucket_id='clarion-library'
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and (metadata->>'size')::bigint <= 20971520
  and (metadata->>'mimetype') in ('application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain')
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders update Clarion library files" on storage.objects
 for update to authenticated using (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 ) with check (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders delete Clarion library files" on storage.objects
 for delete to authenticated using (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
),
 file_name text not null check (char_length(file_name) between 1 and 180),
 mime_type text not null check (mime_type in ('application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain')),
 file_size bigint not null check (file_size > 0 and file_size <= 20971520),
 storage_path text not null unique,
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create index if not exists library_resources_published_idx on public.library_resources(status,created_at desc);
create index if not exists library_resources_category_idx on public.library_resources(category,resource_type,jurisdiction);

alter table public.library_resources enable row level security;
grant select on public.library_resources to anon, authenticated;
grant insert,update,delete on public.library_resources to authenticated;

create policy "Published library resources are readable" on public.library_resources
 for select to anon,authenticated using (
  status='published'
  or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders add library resources" on public.library_resources
 for insert to authenticated with check (
  created_by=(select auth.uid())
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders update library resources" on public.library_resources
 for update to authenticated using (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 ) with check (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders delete library resources" on public.library_resources
 for delete to authenticated using (
  exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('clarion-library','clarion-library',false,20971520,array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'])
on conflict (id) do update set public=false,file_size_limit=20971520,allowed_mime_types=excluded.allowed_mime_types;

create policy "Clarion library files readable by resource audience" on storage.objects
 for select to anon,authenticated using (
  bucket_id='clarion-library' and (
   exists(select 1 from public.library_resources r where r.storage_path=name and r.status='published')
   or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
  )
 );
create policy "Editors and founders upload Clarion library files" on storage.objects
 for insert to authenticated with check (
  bucket_id='clarion-library'
  and (storage.foldername(name))[1]=(select auth.uid())::text
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders update Clarion library files" on storage.objects
 for update to authenticated using (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 ) with check (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
create policy "Editors and founders delete Clarion library files" on storage.objects
 for delete to authenticated using (
  bucket_id='clarion-library'
  and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))
 );
