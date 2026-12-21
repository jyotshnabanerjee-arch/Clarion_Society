-- Require member-submitted articles to remain drafts and improve FK lookup performance.
-- Also limit profile self-service updates to display_name so trusted roles cannot be changed via the Data API.

drop policy if exists "Members submit articles" on public.articles;
create policy "Members submit draft articles"
on public.articles
for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and status = 'draft'
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('member','editor','founder')
  )
);

revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Profiles update own display name" on public.profiles;
create policy "Profiles update own display name"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create index if not exists articles_author_id_idx on public.articles(author_id);
create index if not exists forum_posts_author_id_idx on public.forum_posts(author_id);
create index if not exists library_resources_created_by_idx on public.library_resources(created_by);
create index if not exists moot_submissions_author_id_idx on public.moot_submissions(author_id);
create index if not exists publication_approvals_founder_id_idx on public.publication_approvals(founder_id);
