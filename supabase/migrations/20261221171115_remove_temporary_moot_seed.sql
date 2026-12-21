-- Remove the temporary fictional Moot Court seed.
-- Clarion sections remain empty until editors add and approve content.

delete from public.moot_cases m
where m.title = 'The Riverfront Access Petition'
  and m.jurisdiction = 'Educational simulation'
  and not exists (
    select 1
    from public.moot_submissions s
    where s.case_id = m.id
  );
