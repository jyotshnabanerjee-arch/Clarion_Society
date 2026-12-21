-- Remove dangerous broad table privileges from browser-facing roles.
-- RLS does not protect TRUNCATE, and these roles should never create triggers or references.

revoke truncate, trigger, references
on all tables in schema public
from public, anon, authenticated;

-- Future tables created by the migration owner must receive explicit grants.
alter default privileges for role postgres in schema public
revoke all on tables from anon, authenticated;
