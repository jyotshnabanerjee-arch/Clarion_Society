revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

drop policy if exists "Editors manage moot cases" on public.moot_cases;
create policy "Editors insert moot cases" on public.moot_cases for insert to authenticated with check (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);
create policy "Editors update moot cases" on public.moot_cases for update to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
) with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor')));
create policy "Editors delete moot cases" on public.moot_cases for delete to authenticated using (
 exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('founder','editor'))
);

-- No sample Moot Court cases are seeded. Editors add approved problems through the website.
