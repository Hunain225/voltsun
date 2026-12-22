-- Removes all VoltSun DEMO requests (IDs starting with VS-DEMO). Real requests are not touched.
delete from public.requests where id like 'VS-DEMO%';
select count(*) as demo_left from public.requests where id like 'VS-DEMO%';
