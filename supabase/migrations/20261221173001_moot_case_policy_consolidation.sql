-- Consolidate Moot Court RLS policies to avoid duplicate permissive policy evaluation.

drop policy if exists "Editors read all moot cases" on public.moot_cases;
drop policy if exists "Published moot cases are public" on public.moot_cases;
create policy "Published moot cases and editor workspace"
on public.moot_cases for select to anon,authenticated
using (status='published' or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

drop policy if exists "Editors update draft moot cases" on public.moot_cases;
drop policy if exists "Founders update moot cases" on public.moot_cases;
create policy "Editors and founders update moot cases"
on public.moot_cases for update to authenticated
using (
  (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')))
  or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')
)
with check (
  (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')))
  or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')
);

drop policy if exists "Editors delete draft moot cases" on public.moot_cases;
drop policy if exists "Founders delete moot cases" on public.moot_cases;
create policy "Editors and founders delete moot cases"
on public.moot_cases for delete to authenticated
using (
  (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')))
  or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder')
);
