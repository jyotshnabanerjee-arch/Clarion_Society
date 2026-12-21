-- Keep Moot Court exercises in draft until a founder explicitly publishes them.
alter table public.moot_cases alter column status set default 'draft';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.moot_cases'::regclass
      and conname='moot_cases_status_check'
  ) then
    alter table public.moot_cases
      add constraint moot_cases_status_check
      check (status in ('draft','published'));
  end if;
end;
$$;

drop policy if exists "Editors delete moot cases" on public.moot_cases;
drop policy if exists "Editors insert moot cases" on public.moot_cases;
drop policy if exists "Editors update moot cases" on public.moot_cases;
drop policy if exists "Published moot cases are public" on public.moot_cases;

create policy "Published moot cases are public"
on public.moot_cases for select to anon, authenticated
using (status='published');

create policy "Editors read all moot cases"
on public.moot_cases for select to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

create policy "Editors create draft moot cases"
on public.moot_cases for insert to authenticated
with check (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

create policy "Editors update draft moot cases"
on public.moot_cases for update to authenticated
using (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')))
with check (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

create policy "Founders publish moot cases"
on public.moot_cases for update to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'))
with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));

create policy "Editors delete draft moot cases"
on public.moot_cases for delete to authenticated
using (status='draft' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('founder','editor')));

create policy "Founders delete moot cases"
on public.moot_cases for delete to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='founder'));
