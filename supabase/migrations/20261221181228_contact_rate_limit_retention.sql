-- Expire old keyed contact-rate-limit identifiers after 30 days.
create or replace function public.consume_contact_rate_limit(p_ip_hash text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare current_count integer;
begin
 if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
  raise exception 'A valid rate-limit key is required.';
 end if;

 delete from private.contact_rate_limits
 where window_started_at < now()-interval '30 days';

 insert into private.contact_rate_limits as existing(ip_hash,window_started_at,request_count)
 values(p_ip_hash,now(),1)
 on conflict(ip_hash) do update
 set window_started_at=case when existing.window_started_at<=now()-interval '1 hour' then now() else existing.window_started_at end,
 request_count=case when existing.window_started_at<=now()-interval '1 hour' then 1 else existing.request_count+1 end
 returning request_count into current_count;

 return current_count<=3;
end;
$$;
revoke all on function public.consume_contact_rate_limit(text) from public,anon,authenticated;
grant execute on function public.consume_contact_rate_limit(text) to service_role;
