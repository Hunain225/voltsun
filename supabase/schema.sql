-- VoltSun database. Paste all of this into Supabase: SQL Editor > New query > Run.
-- It is safe to run again: it drops and recreates its own functions and policies.

-- 1. Requests: bookings, partner applications, wrong-information reports and contact messages
create table if not exists public.requests (
  id          text primary key check (id ~ '^VS-[A-Z0-9]{6,10}$'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  kind        text not null check (kind in ('booking', 'partner', 'report', 'contact')),
  service     text check (service in ('install', 'care', 'charge', 'connect')),
  label       text check (char_length(label) <= 120),
  status      text not null default 'Pending'
              check (status in ('Pending', 'Confirmed', 'Done', 'Cancelled', 'Waiting for review', 'Approved', 'Listed', 'Verified', 'Rejected', 'Received')),
  name        text check (char_length(name) <= 100),
  phone       text check (phone ~ '^03[0-9]{9}$'),
  area        text check (char_length(area) <= 200),
  details     jsonb not null default '{}' check (pg_column_size(details) < 8000),
  message     text not null check (char_length(message) <= 4000),
  files       text[] not null default '{}' check (cardinality(files) <= 5),
  team_note   text check (char_length(team_note) <= 1000)
);
-- Added later; these lines also upgrade a database made with an older copy of this file
alter table public.requests add column if not exists reply text check (char_length(reply) <= 1000);
-- Older databases: refresh the list of allowed statuses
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
alter table public.requests add column if not exists handled_by text;
create index if not exists requests_created on public.requests (created_at desc);
create index if not exists requests_phone on public.requests (phone, created_at);

-- 2. Team members: emails of people who may read and update requests.
--    Add yours at the bottom of this file, or later with:
--    insert into public.team (email) values ('name@example.com');
create table if not exists public.team (email text primary key);
alter table public.team add column if not exists name text;
-- The service this member looks after: install, care, charge or connect. Empty means all of them.
alter table public.team add column if not exists service text check (service in ('install', 'care', 'charge', 'connect'));
-- Admins see every service and the general messages. Other members see only their own service.
alter table public.team add column if not exists admin boolean not null default false;

alter table public.requests enable row level security;
alter table public.team enable row level security;  -- no policies: nobody can read it through the API

-- Table access through the API, set here so it does not depend on project defaults.
-- Visitors may only add rows; the team (checked by the policies below) may read and update.
revoke all on public.requests, public.team from anon, authenticated;
grant insert on public.requests to anon, authenticated;
grant select, update, delete on public.requests to authenticated;

create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.team where lower(email) = lower(auth.jwt() ->> 'email'))
$$;

-- Who may see a request: admins, and members without a service, see everything;
-- other members see their own service's requests and the general messages (no service)
create or replace function public.can_see(p_service text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.team t
    where lower(t.email) = lower(auth.jwt() ->> 'email')
      and (t.admin or t.service is null or p_service is null or t.service = p_service)
  )
$$;

-- Partner documents sit in a folder named after their request
create or replace function public.can_see_doc(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.requests r where r.id = split_part(p_name, '/', 1) and public.can_see(r.service))
$$;

-- 3. New rows: the server sets the status and times, and slows down floods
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

drop trigger if exists on_new_request on public.requests;
create trigger on_new_request before insert on public.requests
  for each row execute function public.on_new_request();

-- Records who made the change: a team member's name, or Customer when they cancel
create or replace function public.on_update_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  new.handled_by := coalesce(
    (select coalesce(t.name, t.email) from public.team t where lower(t.email) = lower(auth.jwt() ->> 'email')),
    'Customer');
  new.id := old.id;
  new.created_at := old.created_at;
  return new;
end $$;

drop trigger if exists on_update_request on public.requests;
create trigger on_update_request before update on public.requests
  for each row execute function public.on_update_request();

-- 4. Who can do what
drop policy if exists "anyone can send a request" on public.requests;
create policy "anyone can send a request" on public.requests
  for insert to anon, authenticated with check (kind in ('booking', 'partner', 'report', 'contact'));

drop policy if exists "team can read requests" on public.requests;
create policy "team can read requests" on public.requests
  for select to authenticated using (public.can_see(service));

drop policy if exists "team can update requests" on public.requests;
create policy "team can update requests" on public.requests
  for update to authenticated using (public.can_see(service)) with check (public.can_see(service));

drop policy if exists "team can delete requests" on public.requests;
create policy "team can delete requests" on public.requests
  for delete to authenticated using (public.can_see(service));

-- Live updates on the team page. Realtime still applies the rules above, so each member
-- is only told about requests they are allowed to see.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'requests') then
    alter publication supabase_realtime add table public.requests;
  end if;
end $$;

-- The signed-in member's own name, service and role, for the team page
drop function if exists public.team_me();
create function public.team_me() returns table (email text, name text, service text, admin boolean)
language sql stable security definer set search_path = '' as $$
  select t.email, t.name, t.service, t.admin from public.team t where lower(t.email) = lower(auth.jwt() ->> 'email')
$$;
revoke execute on function public.team_me() from public, anon;
grant execute on function public.team_me() to authenticated;

-- 5. Customers check or cancel their own request with its ID and their mobile number
drop function if exists public.request_status(text, text);
create function public.request_status(p_id text, p_phone text)
returns table (id text, label text, service text, kind text, status text, reply text, created_at timestamptz, updated_at timestamptz, rating int)
language sql stable security definer set search_path = '' as $$
  select r.id, r.label, r.service, r.kind, r.status, r.reply, r.created_at, r.updated_at, (r.details ->> 'rating')::int
  from public.requests r
  where r.id = upper(trim(p_id)) and r.phone is not null and r.phone = p_phone
$$;

create or replace function public.cancel_request(p_id text, p_phone text) returns text
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  update public.requests set status = 'Cancelled'
  where id = upper(trim(p_id)) and phone is not null and phone = p_phone
    and kind = 'booking' and status in ('Pending', 'Confirmed')
  returning status into s;
  return s;
end $$;

grant execute on function public.request_status(text, text) to anon, authenticated;
grant execute on function public.cancel_request(text, text) to anon, authenticated;
grant execute on function public.is_team() to authenticated;
revoke execute on function public.can_see(text) from public, anon;
revoke execute on function public.can_see_doc(text) from public, anon;
grant execute on function public.can_see(text) to authenticated;
grant execute on function public.can_see_doc(text) to authenticated;

-- A customer rates their own finished booking once, with its ID and mobile number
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

-- Listed and verified EV partners for the public Connect page: business details only,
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

-- 6. Partner documents: anyone can upload into a folder named after their application ID,
--    only the team can open them. 5 MB per file, PDF or images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-docs', 'partner-docs', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "anyone can upload partner documents" on storage.objects;
create policy "anyone can upload partner documents" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'partner-docs' and (storage.foldername(name))[1] ~ '^VS-[A-Z0-9]{6,10}$');

drop policy if exists "team can open partner documents" on storage.objects;
create policy "team can open partner documents" on storage.objects
  for select to authenticated using (bucket_id = 'partner-docs' and public.can_see_doc(name));

drop policy if exists "team can delete partner documents" on storage.objects;
create policy "team can delete partner documents" on storage.objects
  for delete to authenticated using (bucket_id = 'partner-docs' and public.can_see_doc(name));

-- 6b. Targets on each member's dashboard: members change only their own service's,
--     the admin any. Unset targets use the numbers from the plans.
create table if not exists public.targets (
  service    text not null check (service in ('install', 'care', 'charge', 'connect')),
  metric     text not null check (metric ~ '^[a-z_]{2,30}$'),
  goal       numeric not null check (goal > 0 and goal < 1000000000000),
  updated_by text check (char_length(updated_by) <= 200),
  updated_at timestamptz not null default now(),
  primary key (service, metric)
);
alter table public.targets enable row level security;
revoke all on public.targets from anon, authenticated;
grant select, insert, update, delete on public.targets to authenticated;

drop policy if exists "team reads targets" on public.targets;
create policy "team reads targets" on public.targets
  for select to authenticated using (public.can_see(service));
drop policy if exists "team adds targets" on public.targets;
create policy "team adds targets" on public.targets
  for insert to authenticated with check (public.can_see(service));
drop policy if exists "team changes targets" on public.targets;
create policy "team changes targets" on public.targets
  for update to authenticated using (public.can_see(service)) with check (public.can_see(service));
drop policy if exists "team removes targets" on public.targets;
create policy "team removes targets" on public.targets
  for delete to authenticated using (public.can_see(service));

-- 7. Your team. One line per member: email they log in with, their name, and their service
--    (install, care, charge or connect; null to see everything first). Create their login first in
--    Authentication > Users > Add user, with Auto Confirm ticked.
-- insert into public.team (email, name, service) values ('your-email@example.com', 'Your name', 'care')
--   on conflict (email) do update set name = excluded.name, service = excluded.service;
-- Make the project lead an admin, who sees every service:
-- update public.team set admin = true where email = 'your-email@example.com';
