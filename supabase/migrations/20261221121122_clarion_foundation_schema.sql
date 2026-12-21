create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Clarion Member',
  role text not null default 'member' check (role in ('member','editor','founder')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'display_name',''), 'Clarion Member'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_clarion on auth.users;
create trigger on_auth_user_created_clarion after insert on auth.users
for each row execute procedure public.handle_new_user();

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  section text not null check (section in ('journal','case-files','world-affairs','know-your-rights','juris-guide')),
  author_id uuid references public.profiles(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','in_review','published','archived')),
  sources jsonb not null default '[]'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.articles enable row level security;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  abstract text not null default '',
  content text not null,
  section text not null check (section in ('journal','case-files','world-affairs','know-your-rights','juris-guide')),
  status text not null default 'submitted' check (status in ('submitted','under_review','accepted','rejected')),
  reviewer_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.submissions enable row level security;

create table public.publication_approvals (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  founder_id uuid not null references public.profiles(id) on delete cascade,
  decision text not null check (decision in ('approve','request_changes')),
  note text,
  created_at timestamptz not null default now(),
  unique(article_id, founder_id)
);
alter table public.publication_approvals enable row level security;

create table public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  topic text not null default 'General discussion',
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.forum_posts enable row level security;

create table public.moot_cases (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  problem text not null,
  jurisdiction text not null default 'Educational simulation',
  status text not null default 'published' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);
alter table public.moot_cases enable row level security;

create table public.moot_submissions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.moot_cases(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  side text not null check (side in ('petitioner','respondent','judge')),
  memorial text not null,
  status text not null default 'submitted' check (status in ('submitted','reviewed')),
  created_at timestamptz not null default now()
);
alter table public.moot_submissions enable row level security;

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;

create policy "Profiles readable by owner" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Profiles update own display name" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()) and role = 'member');

create policy "Published articles are public" on public.articles for select to anon, authenticated using (
 status = 'published' or author_id = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);
create policy "Members submit articles" on public.articles for insert to authenticated with check (
 author_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('member','editor','founder'))
);
create policy "Editors manage articles" on public.articles for update to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
) with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor')));

create policy "Authors and editors read submissions" on public.submissions for select to authenticated using (
 author_id = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);
create policy "Members create submissions" on public.submissions for insert to authenticated with check (
 author_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('member','editor','founder'))
);
create policy "Editors review submissions" on public.submissions for update to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
) with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor')));

create policy "Founders read publication approvals" on public.publication_approvals for select to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'founder')
);
create policy "Founders record publication approvals" on public.publication_approvals for insert to authenticated with check (
 founder_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'founder')
);

create policy "Visible forum posts are public" on public.forum_posts for select to anon, authenticated using (
 status = 'visible' or author_id = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);
create policy "Members create forum posts" on public.forum_posts for insert to authenticated with check (
 author_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('member','editor','founder'))
);
create policy "Editors moderate forum posts" on public.forum_posts for update to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
) with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor')));

create policy "Published moot cases are public" on public.moot_cases for select to anon, authenticated using (status = 'published');
create policy "Editors manage moot cases" on public.moot_cases for all to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
) with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor')));

create policy "Own moot submissions and editor review" on public.moot_submissions for select to authenticated using (
 author_id = (select auth.uid()) or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);
create policy "Members participate in moot court" on public.moot_submissions for insert to authenticated with check (
 author_id = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('member','editor','founder'))
);

create policy "Anyone can send contact messages" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "Founders read contact messages" on public.contact_messages for select to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'founder')
);

grant select on public.articles, public.moot_cases, public.forum_posts to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, insert, update on public.profiles, public.submissions, public.publication_approvals, public.moot_submissions to authenticated;
grant insert, update on public.articles, public.forum_posts, public.moot_cases to authenticated;
grant select on public.contact_messages to authenticated;

create index articles_section_status_published_idx on public.articles(section,status,published_at desc);
create index submissions_author_created_idx on public.submissions(author_id,created_at desc);
create index forum_posts_created_idx on public.forum_posts(created_at desc);
create index moot_submissions_case_author_idx on public.moot_submissions(case_id,author_id);
