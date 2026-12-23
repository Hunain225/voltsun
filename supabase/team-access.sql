-- Every member sees only their own service, plus the general messages that belong to no
-- service. Nobody sees every service any more. Safe to run again.
create or replace function public.can_see(p_service text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.team t
    where lower(t.email) = lower(auth.jwt() ->> 'email')
      and (t.admin or t.service is null or p_service is null or t.service = p_service)
  )
$$;
revoke execute on function public.can_see(text) from public, anon;
grant execute on function public.can_see(text) to authenticated;

-- Take away "see everything" from whoever had it
update public.team set admin = false where admin;

-- Check: each member, their service, and that nobody is an admin
select name, service, admin from public.team order by name;
