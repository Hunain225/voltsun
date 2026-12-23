-- Targets on each member's dashboard. Members see and change only their own service's
-- targets; the admin can change any. Targets left unset use the numbers from the plans.
-- Safe to run again. It is also part of schema.sql.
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
