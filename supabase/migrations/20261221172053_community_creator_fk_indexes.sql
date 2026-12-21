-- Cover the creator foreign keys used by community RLS and moderation queries.
create index if not exists announcements_created_by_idx
  on public.announcements(created_by);
create index if not exists community_projects_created_by_idx
  on public.community_projects(created_by);
