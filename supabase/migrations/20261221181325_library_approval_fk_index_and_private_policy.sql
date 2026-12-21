-- Cover the founder foreign key and make the private rate-limit table's
-- intended service-only RLS boundary explicit.
create index if not exists library_resource_approvals_founder_idx
on public.library_resource_approvals(founder_id);

create policy "Service role access to private contact rate limits"
on private.contact_rate_limits
for all to service_role
using (true)
with check (true);
