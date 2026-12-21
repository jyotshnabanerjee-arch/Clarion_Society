-- Clarion community and administration workspace.
-- Applied to the live Clarion Supabase project as migration version 20261221171500.

create table if not exists public.member_cards (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'Clarion Member' check (char_length(display_name) between 1 and 60),
 bio text not null default '' check (char_length(bio)<=450),
 interests text not null default '' check (char_length(interests)<=180),
 visibility text not null default 'private' check (visibility in ('private','public')),
 portfolio_items jsonb not null default '[]'::jsonb check (jsonb_typeof(portfolio_items)='array' and jsonb_array_length(portfolio_items)<=10 and pg_column_size(portfolio_items)<=16384),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.community_projects (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 3 and 90),
 summary text not null check (char_length(summary) between 3 and 180),
 description text not null check (char_length(description) between 3 and 1400),
 skills text[] not null default '{}' check (cardinality(skills)<=8),
 status text not null default 'proposed' check (status in ('proposed','open','closed','declined')),
 created_by uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.project_applications (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.community_projects(id) on delete cascade,
 applicant_id uuid not null references auth.users(id) on delete cascade,
 note text not null default '' check (char_length(note)<=600),
 status text not null default 'submitted' check (status in ('submitted','accepted','declined')),
 created_at timestamptz not null default now(), unique(project_id,applicant_id)
);
create table if not exists public.announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 3 and 100),
 body text not null check (char_length(body) between 3 and 1400),
 audience text not null default 'public' check (audience in ('public','members')),
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_by uuid not null references auth.users(id) on delete restrict,
 published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.forum_reports (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.forum_posts(id) on delete cascade,
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reason text not null default 'Community review requested' check (char_length(reason)<=120),
 details text not null default '' check (char_length(details)<=800),
 status text not null default 'open' check (status in ('open','reviewed','actioned')),
 created_at timestamptz not null default now(), unique(post_id,reporter_id)
);
create index if not exists community_projects_status_created_idx on public.community_projects(status,created_at desc);
create index if not exists project_applications_project_idx on public.project_applications(project_id,created_at desc);
create index if not exists project_applications_applicant_idx on public.project_applications(applicant_id,created_at desc);
create index if not exists member_cards_public_directory_idx on public.member_cards(visibility,display_name);
create index if not exists forum_reports_reporter_idx on public.forum_reports(reporter_id,created_at desc);
create index if not exists announcements_status_published_idx on public.announcements(status,published_at desc);
create index if not exists forum_reports_status_created_idx on public.forum_reports(status,created_at desc);

alter table public.member_cards enable row level security;
alter table public.community_projects enable row level security;
alter table public.project_applications enable row level security;
alter table public.announcements enable row level security;
alter table public.forum_reports enable row level security;

grant select on public.member_cards to anon,authenticated;
grant select on public.community_projects to anon;
grant select on public.announcements to anon;
grant insert,update on public.member_cards to authenticated;
grant select,insert,update on public.community_projects to authenticated;
grant select,insert,update on public.project_applications to authenticated;
grant select,insert,update on public.announcements to authenticated;
grant select,insert,update on public.forum_reports to authenticated;

create policy "Public member cards visible when opted in" on public.member_cards for select to anon,authenticated using (visibility='public' or user_id=(select auth.uid()));
create policy "Members create own member card" on public.member_cards for insert to authenticated with check (user_id=(select auth.uid()));
create policy "Members update own member card" on public.member_cards for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create policy "Open projects visible to everyone" on public.community_projects for select to anon,authenticated using (status='open' or created_by=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Members propose projects" on public.community_projects for insert to authenticated with check (created_by=(select auth.uid()) and status='proposed');
create policy "Founders manage projects" on public.community_projects for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Applicants and founders read applications" on public.project_applications for select to authenticated using (applicant_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Members apply to open projects" on public.project_applications for insert to authenticated with check (applicant_id=(select auth.uid()) and status='submitted' and exists(select 1 from public.community_projects cp where cp.id=project_id and cp.status='open'));
create policy "Founders review applications" on public.project_applications for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Published announcements visible to audience" on public.announcements for select to anon,authenticated using ((status='published' and (audience='public' or (select auth.uid()) is not null)) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Founders create announcements" on public.announcements for insert to authenticated with check (created_by=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
create policy "Founders update announcements" on public.announcements for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Members submit own reports" on public.forum_reports for insert to authenticated with check (reporter_id=(select auth.uid()) and status='open' and exists(select 1 from public.forum_posts fp where fp.id=post_id and fp.status='visible'));
create policy "Reporters and moderators read reports" on public.forum_reports for select to authenticated using (reporter_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));
create policy "Moderators update reports" on public.forum_reports for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor'))) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

-- Keep modified timestamps reliable for editable community records.
create or replace function public.touch_community_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.touch_community_updated_at() from public, anon, authenticated;

drop trigger if exists member_cards_touch_updated_at on public.member_cards;
create trigger member_cards_touch_updated_at
before update on public.member_cards
for each row execute function public.touch_community_updated_at();

drop trigger if exists community_projects_touch_updated_at on public.community_projects;
create trigger community_projects_touch_updated_at
before update on public.community_projects
for each row execute function public.touch_community_updated_at();

drop trigger if exists announcements_touch_updated_at on public.announcements;
create trigger announcements_touch_updated_at
before update on public.announcements
for each row execute function public.touch_community_updated_at();
