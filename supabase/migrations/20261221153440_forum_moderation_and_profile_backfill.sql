-- Ensure existing Auth users receive ordinary member profiles.
-- Signup-triggered profiles always default to member; never promote from user metadata.
insert into public.profiles (id, display_name, role)
select
  u.id,
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''), 'Clarion Member'),
  'member'
from auth.users u
on conflict (id) do nothing;

-- New community posts must enter the moderation queue.
drop policy if exists "Members create forum posts" on public.forum_posts;
drop policy if exists "Members create forum posts pending moderation" on public.forum_posts;
create policy "Members create forum posts pending moderation"
on public.forum_posts for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and status = 'hidden'
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('member', 'editor', 'founder')
  )
);
