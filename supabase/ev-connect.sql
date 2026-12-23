-- EV Connect: partner levels and customer ratings. Run once in the Supabase SQL Editor.
--   Partner applications: Pending -> Listed (shown on the website) -> Verified (documents
--   and a visit checked), or Rejected.
--   Customers can rate a booking from 1 to 5 once it is Done.

-- 1. Allowed statuses, with Listed and Verified added
do $$
declare c text;
begin
  for c in select conname from pg_constraint
           where conrelid = 'public.requests'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.requests drop constraint %I', c);
  end loop;
end $$;
alter table public.requests add constraint requests_status_check
  check (status in ('Pending', 'Confirmed', 'Done', 'Cancelled', 'Waiting for review', 'Approved', 'Listed', 'Verified', 'Rejected', 'Received'));

-- 2. Move existing applications to the new names. Approved partners become Listed, because
--    nobody has checked their documents and site yet. "Last changed by" stays as it was.
alter table public.requests disable trigger on_update_request;
update public.requests set status = 'Pending' where kind = 'partner' and status = 'Waiting for review';
update public.requests set status = 'Listed' where kind = 'partner' and status = 'Approved'
  and details ->> 'partner' in ('station', 'tech', 'technician', 'mobile');
alter table public.requests enable trigger on_update_request;

-- 3. New partner applications start as Pending
create or replace function public.on_new_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.phone is not null and (
    select count(*) from public.requests where phone = new.phone and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'Too many requests from this number. Please try again in an hour.';
  end if;
  if (select count(*) from public.requests where created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'We are receiving a lot of requests right now. Please try again in a few minutes.';
  end if;
  new.created_at := now();
  new.updated_at := now();
  new.team_note := null;
  new.reply := null;
  new.handled_by := null;
  new.status := case new.kind when 'booking' then 'Pending' when 'partner' then 'Pending' else 'Received' end;
  return new;
end $$;

-- 4. Listed and verified EV partners for the public Connect page (installers, suppliers and
--    other partners from the Work with VoltSun page never show here): business details only,
--    never the phone number, email, contact person or documents.
drop function if exists public.verified_partners();
create function public.verified_partners()
returns table (id text, partner text, info jsonb, level text, approved_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id,
         r.details ->> 'partner',
         jsonb_strip_nulls(jsonb_build_object(
           'biz', r.details -> 'biz', 'city', r.details -> 'city', 'site', r.details -> 'site',
           'plugs', r.details -> 'plugs', 'kw', r.details -> 'kw', 'rate', r.details -> 'rate',
           'hours', r.details -> 'hours', 'chargers', r.details -> 'chargers', 'units', r.details -> 'units',
           'capacity', r.details -> 'capacity', 'cover', r.details -> 'cover', 'fee', r.details -> 'fee',
           'skills', r.details -> 'skills', 'years', r.details -> 'years', 'training', r.details -> 'training',
           'tools', r.details -> 'tools', 'availability', r.details -> 'availability', 'visit', r.details -> 'visit',
           'lat', r.details -> 'lat', 'lng', r.details -> 'lng',
           'neeca', (coalesce(r.details ->> 'neeca', '') <> '' and r.details ->> 'neeca' not in ('none', 'applied'))
         )),
         case when r.status = 'Verified' then 'verified' else 'listed' end,
         r.updated_at
  from public.requests r
  where r.kind = 'partner' and r.status in ('Listed', 'Verified') and coalesce(r.details ->> 'biz', '') <> ''
    and r.details ->> 'partner' in ('station', 'tech', 'technician', 'mobile')
    and r.id not like 'VS-DEMO%'
  order by (r.status = 'Verified') desc, r.updated_at desc
$$;
revoke execute on function public.verified_partners() from public;
grant execute on function public.verified_partners() to anon, authenticated;

-- 5. Status lookup also says whether the customer has rated the booking
drop function if exists public.request_status(text, text);
create function public.request_status(p_id text, p_phone text)
returns table (id text, label text, service text, kind text, status text, reply text, created_at timestamptz, updated_at timestamptz, rating int)
language sql stable security definer set search_path = '' as $$
  select r.id, r.label, r.service, r.kind, r.status, r.reply, r.created_at, r.updated_at, (r.details ->> 'rating')::int
  from public.requests r
  where r.id = upper(trim(p_id)) and r.phone is not null and r.phone = p_phone
$$;
grant execute on function public.request_status(text, text) to anon, authenticated;

-- 6. A customer rates their own finished booking once, with its ID and mobile number
create or replace function public.rate_request(p_id text, p_phone text, p_stars int, p_answer text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_stars is null or p_stars < 1 or p_stars > 5 then return false; end if;
  update public.requests
     set details = details || jsonb_strip_nulls(jsonb_build_object(
           'rating', p_stars, 'feedback', left(nullif(trim(p_answer), ''), 300), 'rated_at', now()))
   where id = upper(trim(p_id)) and phone is not null and phone = p_phone
     and kind = 'booking' and status = 'Done' and not (details ? 'rating');
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke execute on function public.rate_request(text, text, int, text) from public;
grant execute on function public.rate_request(text, text, int, text) to anon, authenticated;

-- Check: partner applications by status
select status, count(*) from public.requests where kind = 'partner' group by status order by status;
