-- Create a safe member profile automatically after Supabase Auth signup.
-- Role is always set to 'member'; user-editable metadata cannot grant privileges.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.handle_new_clarion_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), 'Clarion Member'),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_clarion_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_clarion on auth.users;
create trigger on_auth_user_created_clarion
after insert on auth.users
for each row execute function private.handle_new_clarion_user();

-- Private, account-owned progress for Case Drops and Contributor Portfolios.
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null check (feature in ('case-drop', 'portfolio')),
  item_key text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learning_progress_owner_feature_item_key unique (user_id, feature, item_key)
);

alter table public.learning_progress enable row level security;

revoke all on public.learning_progress from anon, public;
grant select, insert, update, delete on public.learning_progress to authenticated;

drop policy if exists "Members read their learning progress" on public.learning_progress;
create policy "Members read their learning progress"
on public.learning_progress for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Members create their learning progress" on public.learning_progress;
create policy "Members create their learning progress"
on public.learning_progress for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Members update their learning progress" on public.learning_progress;
create policy "Members update their learning progress"
on public.learning_progress for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Members delete their learning progress" on public.learning_progress;
create policy "Members delete their learning progress"
on public.learning_progress for delete
to authenticated
using ((select auth.uid()) = user_id);
