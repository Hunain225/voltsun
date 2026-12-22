-- Approved EV Connect partners, for the public Connect page.
-- Only business details are shared: never the phone number, the contact person or documents.
-- Safe to run again. It is also part of schema.sql.
create or replace function public.verified_partners()
returns table (id text, partner text, info jsonb, approved_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id,
         r.details ->> 'partner',
         jsonb_strip_nulls(jsonb_build_object(
           'biz', r.details -> 'biz', 'city', r.details -> 'city', 'site', r.details -> 'site',
           'plugs', r.details -> 'plugs', 'kw', r.details -> 'kw', 'rate', r.details -> 'rate',
           'hours', r.details -> 'hours', 'units', r.details -> 'units', 'cover', r.details -> 'cover',
           'fee', r.details -> 'fee', 'skills', r.details -> 'skills', 'years', r.details -> 'years',
           'training', r.details -> 'training', 'visit', r.details -> 'visit', 'lat', r.details -> 'lat', 'lng', r.details -> 'lng',
           'neeca', (coalesce(r.details ->> 'neeca', '') <> '')
         )),
         r.updated_at
  from public.requests r
  where r.kind = 'partner' and r.status = 'Approved' and coalesce(r.details ->> 'biz', '') <> ''
    and r.id not like 'VS-DEMO%'
  order by r.updated_at desc
$$;
revoke execute on function public.verified_partners() from public;
grant execute on function public.verified_partners() to anon, authenticated;
