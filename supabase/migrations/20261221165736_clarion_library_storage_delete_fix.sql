-- Fix Clarion Library Storage deletion permissions.
-- Editors and founders may remove any Library file, regardless of uploader.
-- Upload and update operations remain restricted to the uploader's own folder.

drop policy if exists "Editors and founders delete Clarion library files" on storage.objects;

create policy "Editors and founders delete Clarion library files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'clarion-library'
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('founder', 'editor')
  )
);
