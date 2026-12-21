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

insert into public.moot_cases (title,summary,problem,jurisdiction,status)
select
 'The Riverfront Access Petition',
 'A fictional public-law problem about access to a public riverfront, administrative decision-making and competing community interests.',
 'A municipal authority has restricted access to a public riverfront area while it carries out redevelopment works. A local student association argues that the restriction is broader and longer than necessary and that the authority did not adequately explain its decision. The authority responds that the restriction is temporary and necessary for public safety and environmental protection. Prepare arguments for both sides. Identify the legal questions, relevant principles, evidence each side would seek, and a proportionate remedy. This is a fictional educational exercise; participants should identify the applicable jurisdiction and research real authorities independently.',
 'Educational simulation','published'
where not exists (select 1 from public.moot_cases where title = 'The Riverfront Access Petition');
