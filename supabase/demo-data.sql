-- VoltSun DEMO data: 86 practice requests so each team can learn the dashboard.
-- install 20, care 20, charge 20, connect 24, general 2.
-- Every ID starts with VS-DEMO, phone numbers are fake (0300 0000xxx), and the team note says DEMO.
-- Demo partners never show on the public Connect page, even if someone approves one.
-- Run all of this once in Supabase: SQL Editor > New query > Run. Safe to run again.
-- Remove everything later with supabase/demo-remove.sql.

begin;

-- Approved partners for the public Connect page, now skipping demo rows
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
           'training', r.details -> 'training', 'visit', r.details -> 'visit',
           'lat', r.details -> 'lat', 'lng', r.details -> 'lng',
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

-- The new-request trigger resets status, times and notes and limits floods, so it is paused
-- for this one insert and switched back on straight after.
alter table public.requests disable trigger on_new_request;

delete from public.requests where id like 'VS-DEMO%';

insert into public.requests (id, created_at, updated_at, kind, service, label, status, name, phone, area, details, message, team_note, reply, handled_by) values
  ('VS-DEMOI01', now() - interval '3 hours', now() - interval '3 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Bilal Ahmed', '03000000101', 'DHA Phase 6, Karachi', '{"size":"5","units":"420","roof":"flat","date":"2026-12-24","time":"Morning","notes":"We have a 2 ton AC and a water pump."}'::jsonb, 'VoltSun request VS-DEMOI01
Service: Solar & Wind Installation
Name: Bilal Ahmed
Phone: 0300 0000101
Area: DHA Phase 6, Karachi
Preferred date: 2026-12-24
Preferred time: Morning
System you have in mind: 5 kW, on-grid
Monthly units on your bill: 420
Roof type: Flat concrete roof
Estimate: Rs 396,000 to 484,000
Notes: We have a 2 ton AC and a water pump.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI02', now() - interval '9 hours', now() - interval '9 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Sana Tariq', '03000000102', 'Gulshan-e-Iqbal Block 13, Karachi', '{"size":"5h","units":"380","roof":"flat","date":"2026-12-26","time":"Afternoon","notes":"Load-shedding is the main problem."}'::jsonb, 'VoltSun request VS-DEMOI02
Service: Solar & Wind Installation
Name: Sana Tariq
Phone: 0300 0000102
Area: Gulshan-e-Iqbal Block 13, Karachi
Preferred date: 2026-12-26
Preferred time: Afternoon
System you have in mind: 5 kW + 5.1 kWh battery, hybrid
Monthly units on your bill: 380
Roof type: Flat concrete roof
Estimate: About Rs 660,000
Notes: Load-shedding is the main problem.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI03', now() - interval '30 hours', now() - interval '24 hours', 'booking', 'install', 'Solar & Wind Installation', 'Confirmed', 'Imran Qureshi', '03000000103', 'North Nazimabad Block H, Karachi', '{"size":"10","units":"900","roof":"flat","date":"2026-12-25","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOI03
Service: Solar & Wind Installation
Name: Imran Qureshi
Phone: 0300 0000103
Area: North Nazimabad Block H, Karachi
Preferred date: 2026-12-25
Preferred time: Morning
System you have in mind: 10 kW, on-grid
Monthly units on your bill: 900
Roof type: Flat concrete roof
Estimate: Rs 734,000 to 897,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Big roof, no shade. Bring the drone.', 'Survey booked for Thursday 10 am. Please keep the roof door open.', 'Umer'),
  ('VS-DEMOI04', now() - interval '14 hours', now() - interval '14 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Farah Naz', '03000000104', 'PECHS Block 2, Karachi', '{"size":"3","units":"250","roof":"flat","date":"2026-12-27","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOI04
Service: Solar & Wind Installation
Name: Farah Naz
Phone: 0300 0000104
Area: PECHS Block 2, Karachi
Preferred date: 2026-12-27
Preferred time: Evening
System you have in mind: 3 kW, on-grid
Monthly units on your bill: 250
Roof type: Flat concrete roof
Estimate: Rs 306,000 to 374,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI05', now() - interval '20 hours', now() - interval '20 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Kashif Mehmood', '03000000105', 'Malir Cantt, Karachi', '{"size":"wind","units":"300","roof":"ground","date":"2026-12-28","time":"Morning","notes":"Open land behind the house, very windy in summer."}'::jsonb, 'VoltSun request VS-DEMOI05
Service: Solar & Wind Installation
Name: Kashif Mehmood
Phone: 0300 0000105
Area: Malir Cantt, Karachi
Preferred date: 2026-12-28
Preferred time: Morning
System you have in mind: Small wind turbine
Monthly units on your bill: 300
Roof type: Open ground
Estimate: After a site survey
Notes: Open land behind the house, very windy in summer.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI06', now() - interval '260 hours', now() - interval '60 hours', 'booking', 'install', 'Solar & Wind Installation', 'Done', 'Ayesha Siddiqui', '03000000106', 'Clifton Block 5, Karachi', '{"size":"10h","units":"1100","roof":"flat","date":"2026-12-13","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOI06
Service: Solar & Wind Installation
Name: Ayesha Siddiqui
Phone: 0300 0000106
Area: Clifton Block 5, Karachi
Preferred date: 2026-12-13
Preferred time: Morning
System you have in mind: 10 kW + 10.2 kWh battery, hybrid
Monthly units on your bill: 1100
Roof type: Flat concrete roof
Estimate: About Rs 1,410,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Customer happy. Follow up in 1 month.', 'System installed and tested. Net metering papers handed over.', 'Umer'),
  ('VS-DEMOI07', now() - interval '50 hours', now() - interval '30 hours', 'booking', 'install', 'Solar & Wind Installation', 'Confirmed', 'Usman Ghani', '03000000107', 'Gulistan-e-Jauhar Block 15, Karachi', '{"size":"6","units":"520","roof":"flat","date":"2026-12-23","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOI07
Service: Solar & Wind Installation
Name: Usman Ghani
Phone: 0300 0000107
Area: Gulistan-e-Jauhar Block 15, Karachi
Preferred date: 2026-12-23
Preferred time: Afternoon
System you have in mind: 6 kW, on-grid
Monthly units on your bill: 520
Roof type: Flat concrete roof
Estimate: Rs 465,000 to 568,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Quote sent: 6 kW on-grid.', 'Our engineer will call you a day before the survey.', 'Umer'),
  ('VS-DEMOI08', now() - interval '5 hours', now() - interval '5 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Hira Saleem', '03000000108', 'Bahria Town, Karachi', '{"roof":"sloped","date":"2026-12-29","notes":"Not sure what size I need."}'::jsonb, 'VoltSun request VS-DEMOI08
Service: Solar & Wind Installation
Name: Hira Saleem
Phone: 0300 0000108
Area: Bahria Town, Karachi
Preferred date: 2026-12-29
System you have in mind: Not sure yet
Roof type: Sloped or sheet roof
Estimate: After a site survey
Notes: Not sure what size I need.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI09', now() - interval '40 hours', now() - interval '40 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Zeeshan Ali', '03000000109', 'Korangi Industrial Area, Karachi', '{"size":"10","units":"2400","roof":"flat","date":"2026-12-30","time":"Morning","notes":"Factory roof. Need a quotation for bigger system too."}'::jsonb, 'VoltSun request VS-DEMOI09
Service: Solar & Wind Installation
Name: Zeeshan Ali
Phone: 0300 0000109
Area: Korangi Industrial Area, Karachi
Preferred date: 2026-12-30
Preferred time: Morning
System you have in mind: 10 kW, on-grid
Monthly units on your bill: 2400
Roof type: Flat concrete roof
Estimate: Rs 734,000 to 897,000
Notes: Factory roof. Need a quotation for bigger system too.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI10', now() - interval '300 hours', now() - interval '40 hours', 'booking', 'install', 'Solar & Wind Installation', 'Done', 'Mariam Khan', '03000000110', 'Federal B Area Block 7, Karachi', '{"size":"5","units":"450","roof":"flat","date":"2026-12-19","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOI10
Service: Solar & Wind Installation
Name: Mariam Khan
Phone: 0300 0000110
Area: Federal B Area Block 7, Karachi
Preferred date: 2026-12-19
Preferred time: Afternoon
System you have in mind: 5 kW, on-grid
Monthly units on your bill: 450
Roof type: Flat concrete roof
Estimate: Rs 396,000 to 484,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Paid in full.', 'Installation finished. Thank you for choosing VoltSun.', 'Umer'),
  ('VS-DEMOI11', now() - interval '120 hours', now() - interval '20 hours', 'booking', 'install', 'Solar & Wind Installation', 'Cancelled', 'Adnan Shah', '03000000111', 'Scheme 33, Karachi', '{"size":"5h","units":"400","roof":"flat","date":"2026-12-21"}'::jsonb, 'VoltSun request VS-DEMOI11
Service: Solar & Wind Installation
Name: Adnan Shah
Phone: 0300 0000111
Area: Scheme 33, Karachi
Preferred date: 2026-12-21
System you have in mind: 5 kW + 5.1 kWh battery, hybrid
Monthly units on your bill: 400
Roof type: Flat concrete roof
Estimate: About Rs 660,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Customer went with a cheaper offer.', 'Cancelled as you asked. You can book again any time.', 'Umer'),
  ('VS-DEMOI12', now() - interval '2 hours', now() - interval '2 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Nida Rehman', '03000000112', 'Defence View, Karachi', '{"size":"3","units":"200","roof":"flat","date":"2027-01-01","time":"Evening","notes":"Rented house, owner has agreed."}'::jsonb, 'VoltSun request VS-DEMOI12
Service: Solar & Wind Installation
Name: Nida Rehman
Phone: 0300 0000112
Area: Defence View, Karachi
Preferred date: 2027-01-01
Preferred time: Evening
System you have in mind: 3 kW, on-grid
Monthly units on your bill: 200
Roof type: Flat concrete roof
Estimate: Rs 306,000 to 374,000
Notes: Rented house, owner has agreed.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI13', now() - interval '70 hours', now() - interval '40 hours', 'booking', 'install', 'Solar & Wind Installation', 'Confirmed', 'Faisal Iqbal', '03000000113', 'Hyderabad, Qasimabad', '{"size":"6","units":"600","roof":"flat","date":"2027-01-03","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOI13
Service: Solar & Wind Installation
Name: Faisal Iqbal
Phone: 0300 0000113
Area: Hyderabad, Qasimabad
Preferred date: 2027-01-03
Preferred time: Morning
System you have in mind: 6 kW, on-grid
Monthly units on your bill: 600
Roof type: Flat concrete roof
Estimate: Rs 465,000 to 568,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Outside Karachi, confirm travel cost.', 'We can survey in Hyderabad on the 3rd. Travel charge applies.', 'Umer'),
  ('VS-DEMOI14', now() - interval '26 hours', now() - interval '26 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Rabia Anwar', '03000000114', 'Saddar, Karachi', '{"units":"180","roof":"sloped","date":"2026-12-31","notes":"Sheet roof on top floor."}'::jsonb, 'VoltSun request VS-DEMOI14
Service: Solar & Wind Installation
Name: Rabia Anwar
Phone: 0300 0000114
Area: Saddar, Karachi
Preferred date: 2026-12-31
System you have in mind: Not sure yet
Monthly units on your bill: 180
Roof type: Sloped or sheet roof
Estimate: After a site survey
Notes: Sheet roof on top floor.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI15', now() - interval '150 hours', now() - interval '10 hours', 'booking', 'install', 'Solar & Wind Installation', 'Cancelled', 'Tahir Hussain', '03000000115', 'Shah Faisal Colony, Karachi', '{"size":"wind","roof":"flat","date":"2027-01-02","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOI15
Service: Solar & Wind Installation
Name: Tahir Hussain
Phone: 0300 0000115
Area: Shah Faisal Colony, Karachi
Preferred date: 2027-01-02
Preferred time: Afternoon
System you have in mind: Small wind turbine
Roof type: Flat concrete roof
Estimate: After a site survey', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Advised solar.', 'Wind speed at your site is too low for a turbine. We suggest solar instead.', 'Umer'),
  ('VS-DEMOI16', now() - interval '7 hours', now() - interval '7 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Sadia Javed', '03000000116', 'Gulshan-e-Maymar, Karachi', '{"size":"10h","units":"1300","roof":"ground","date":"2027-01-04","time":"Morning","notes":"Farmhouse, needs battery backup."}'::jsonb, 'VoltSun request VS-DEMOI16
Service: Solar & Wind Installation
Name: Sadia Javed
Phone: 0300 0000116
Area: Gulshan-e-Maymar, Karachi
Preferred date: 2027-01-04
Preferred time: Morning
System you have in mind: 10 kW + 10.2 kWh battery, hybrid
Monthly units on your bill: 1300
Roof type: Open ground
Estimate: About Rs 1,410,000
Notes: Farmhouse, needs battery backup.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOI17', now() - interval '400 hours', now() - interval '70 hours', 'booking', 'install', 'Solar & Wind Installation', 'Done', 'Owais Raza', '03000000117', 'Model Colony, Karachi', '{"size":"5","units":"480","roof":"flat","date":"2026-12-16","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOI17
Service: Solar & Wind Installation
Name: Owais Raza
Phone: 0300 0000117
Area: Model Colony, Karachi
Preferred date: 2026-12-16
Preferred time: Morning
System you have in mind: 5 kW, on-grid
Monthly units on your bill: 480
Roof type: Flat concrete roof
Estimate: Rs 396,000 to 484,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'All done. Your warranty card is in the file we left.', 'Umer'),
  ('VS-DEMOI18', now() - interval '1 hours', now() - interval '1 hours', 'booking', 'install', 'Solar & Wind Installation', 'Pending', 'Kiran Fatima', '03000000118', 'Nazimabad No. 3, Karachi', '{"size":"3","units":"230","roof":"flat","date":"2027-01-06","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOI18
Service: Solar & Wind Installation
Name: Kiran Fatima
Phone: 0300 0000118
Area: Nazimabad No. 3, Karachi
Preferred date: 2027-01-06
Preferred time: Evening
System you have in mind: 3 kW, on-grid
Monthly units on your bill: 230
Roof type: Flat concrete roof
Estimate: Rs 306,000 to 374,000', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC01', now() - interval '4 hours', now() - interval '4 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Ahmed Raza', '03000000119', 'DHA Phase 8, Karachi', '{"panels":"12","plan":"visit","date":"2026-12-24","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC01
Service: Panel Cleaning & Care
Name: Ahmed Raza
Phone: 0300 0000119
Area: DHA Phase 8, Karachi
Preferred date: 2026-12-24
Preferred time: Morning
Number of panels: 12
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,800', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC02', now() - interval '28 hours', now() - interval '23 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Confirmed', 'Saima Akhtar', '03000000120', 'Clifton Block 9, Karachi', '{"panels":"20","plan":"monthly","birds":"1","date":"2026-12-25","time":"Morning","notes":"Lots of pigeons."}'::jsonb, 'VoltSun request VS-DEMOC02
Service: Panel Cleaning & Care
Name: Saima Akhtar
Phone: 0300 0000120
Area: Clifton Block 9, Karachi
Preferred date: 2026-12-25
Preferred time: Morning
Number of panels: 20
How often: Monthly plan
Bird-proofing (keeps pigeons from nesting under panels): Yes, add it (from Rs 8,000, once)
Estimate: From Rs 2,000 / month
Notes: Lots of pigeons.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Pigeons under panels, bring mesh.', 'Our team will come at 9 am. Please make sure the roof is open.', 'Hunain'),
  ('VS-DEMOC03', now() - interval '6 hours', now() - interval '6 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Hamza Sheikh', '03000000121', 'Gulshan-e-Iqbal Block 4, Karachi', '{"panels":"8","plan":"visit","date":"2026-12-23","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOC03
Service: Panel Cleaning & Care
Name: Hamza Sheikh
Phone: 0300 0000121
Area: Gulshan-e-Iqbal Block 4, Karachi
Preferred date: 2026-12-23
Preferred time: Afternoon
Number of panels: 8
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,500', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC04', now() - interval '200 hours', now() - interval '50 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Done', 'Uzma Pervaiz', '03000000122', 'PECHS Block 6, Karachi', '{"panels":"16","plan":"quarterly","date":"2026-12-18","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC04
Service: Panel Cleaning & Care
Name: Uzma Pervaiz
Phone: 0300 0000122
Area: PECHS Block 6, Karachi
Preferred date: 2026-12-18
Preferred time: Morning
Number of panels: 16
How often: Quarterly plan
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: From Rs 6,000 / quarter', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Before/after photos shared.', 'Cleaning done. Output went up after the wash. Photos sent on WhatsApp.', 'Hunain'),
  ('VS-DEMOC05', now() - interval '11 hours', now() - interval '11 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Waqas Butt', '03000000123', 'North Karachi Sector 11, Karachi', '{"panels":"10","plan":"visit","date":"2026-12-27","time":"Evening","notes":"Panels very dusty after the storm."}'::jsonb, 'VoltSun request VS-DEMOC05
Service: Panel Cleaning & Care
Name: Waqas Butt
Phone: 0300 0000123
Area: North Karachi Sector 11, Karachi
Preferred date: 2026-12-27
Preferred time: Evening
Number of panels: 10
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,500
Notes: Panels very dusty after the storm.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC06', now() - interval '46 hours', now() - interval '34 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Confirmed', 'Amna Yousuf', '03000000124', 'Bahadurabad, Karachi', '{"panels":"24","plan":"monthly","birds":"1","date":"2026-12-24","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC06
Service: Panel Cleaning & Care
Name: Amna Yousuf
Phone: 0300 0000124
Area: Bahadurabad, Karachi
Preferred date: 2026-12-24
Preferred time: Morning
Number of panels: 24
How often: Monthly plan
Bird-proofing (keeps pigeons from nesting under panels): Yes, add it (from Rs 8,000, once)
Estimate: From Rs 2,000 / month', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Mesh for 24 panels.', 'Confirmed for Saturday morning. Bird-proofing will be done on the same visit.', 'Hunain'),
  ('VS-DEMOC07', now() - interval '15 hours', now() - interval '15 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Shahid Latif', '03000000125', 'Korangi No. 5, Karachi', '{"panels":"40","plan":"monthly","date":"2026-12-28","time":"Morning","notes":"Small factory roof. Can you do every month?"}'::jsonb, 'VoltSun request VS-DEMOC07
Service: Panel Cleaning & Care
Name: Shahid Latif
Phone: 0300 0000125
Area: Korangi No. 5, Karachi
Preferred date: 2026-12-28
Preferred time: Morning
Number of panels: 40
How often: Monthly plan
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: From Rs 2,000 / month
Notes: Small factory roof. Can you do every month?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC08', now() - interval '90 hours', now() - interval '30 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Done', 'Mehwish Ali', '03000000126', 'Gulistan-e-Jauhar Block 7, Karachi', '{"panels":"6","plan":"visit","date":"2026-12-20","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOC08
Service: Panel Cleaning & Care
Name: Mehwish Ali
Phone: 0300 0000126
Area: Gulistan-e-Jauhar Block 7, Karachi
Preferred date: 2026-12-20
Preferred time: Afternoon
Number of panels: 6
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,500', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'All clean. Thank you!', 'Hunain'),
  ('VS-DEMOC09', now() - interval '3 hours', now() - interval '3 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Junaid Akram', '03000000127', 'DHA Phase 2, Karachi', '{"panels":"14","plan":"quarterly","birds":"1","date":"2026-12-29","time":"Morning","notes":"Birds nest under the panels."}'::jsonb, 'VoltSun request VS-DEMOC09
Service: Panel Cleaning & Care
Name: Junaid Akram
Phone: 0300 0000127
Area: DHA Phase 2, Karachi
Preferred date: 2026-12-29
Preferred time: Morning
Number of panels: 14
How often: Quarterly plan
Bird-proofing (keeps pigeons from nesting under panels): Yes, add it (from Rs 8,000, once)
Estimate: From Rs 6,000 / quarter
Notes: Birds nest under the panels.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC10', now() - interval '60 hours', now() - interval '10 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Cancelled', 'Fozia Bano', '03000000128', 'Malir City, Karachi', '{"panels":"9","plan":"visit","date":"2026-12-22","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOC10
Service: Panel Cleaning & Care
Name: Fozia Bano
Phone: 0300 0000128
Area: Malir City, Karachi
Preferred date: 2026-12-22
Preferred time: Evening
Number of panels: 9
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,500', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Customer travelling.', 'Cancelled as you asked.', 'Hunain'),
  ('VS-DEMOC11', now() - interval '33 hours', now() - interval '25 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Confirmed', 'Rizwan Haider', '03000000129', 'Federal B Area Block 16, Karachi', '{"panels":"18","plan":"monthly","date":"2026-12-26","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC11
Service: Panel Cleaning & Care
Name: Rizwan Haider
Phone: 0300 0000129
Area: Federal B Area Block 16, Karachi
Preferred date: 2026-12-26
Preferred time: Morning
Number of panels: 18
How often: Monthly plan
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: From Rs 2,000 / month', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Monthly, 1st week each month.', 'Monthly plan started. First visit on the date you picked.', 'Hunain'),
  ('VS-DEMOC12', now() - interval '18 hours', now() - interval '18 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Asma Noor', '03000000130', 'Clifton Block 2, Karachi', '{"panels":"30","plan":"quarterly","birds":"1","date":"2026-12-30","time":"Morning","notes":"Apartment building roof, need permission letter?"}'::jsonb, 'VoltSun request VS-DEMOC12
Service: Panel Cleaning & Care
Name: Asma Noor
Phone: 0300 0000130
Area: Clifton Block 2, Karachi
Preferred date: 2026-12-30
Preferred time: Morning
Number of panels: 30
How often: Quarterly plan
Bird-proofing (keeps pigeons from nesting under panels): Yes, add it (from Rs 8,000, once)
Estimate: From Rs 6,000 / quarter
Notes: Apartment building roof, need permission letter?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC13', now() - interval '280 hours', now() - interval '30 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Done', 'Danish Iqbal', '03000000131', 'Gulshan-e-Hadeed, Karachi', '{"panels":"12","plan":"visit","date":"2026-12-15","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOC13
Service: Panel Cleaning & Care
Name: Danish Iqbal
Phone: 0300 0000131
Area: Gulshan-e-Hadeed, Karachi
Preferred date: 2026-12-15
Preferred time: Afternoon
Number of panels: 12
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,800', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Loose MC4 connector fixed.', 'Done. We noticed a loose cable and tightened it.', 'Hunain'),
  ('VS-DEMOC14', now() - interval '1 hours', now() - interval '1 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Sobia Riaz', '03000000132', 'Garden East, Karachi', '{"panels":"7","plan":"visit","date":"2026-12-31","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC14
Service: Panel Cleaning & Care
Name: Sobia Riaz
Phone: 0300 0000132
Area: Garden East, Karachi
Preferred date: 2026-12-31
Preferred time: Morning
Number of panels: 7
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,500', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC15', now() - interval '8 hours', now() - interval '8 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Kamran Aziz', '03000000133', 'Tariq Road, Karachi', '{"panels":"22","plan":"monthly","birds":"1","date":"2026-12-25","time":"Morning","notes":"Shop roof, can you come early?"}'::jsonb, 'VoltSun request VS-DEMOC15
Service: Panel Cleaning & Care
Name: Kamran Aziz
Phone: 0300 0000133
Area: Tariq Road, Karachi
Preferred date: 2026-12-25
Preferred time: Morning
Number of panels: 22
How often: Monthly plan
Bird-proofing (keeps pigeons from nesting under panels): Yes, add it (from Rs 8,000, once)
Estimate: From Rs 2,000 / month
Notes: Shop roof, can you come early?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC16', now() - interval '350 hours', now() - interval '30 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Done', 'Lubna Shafiq', '03000000134', 'Defence Phase 5, Karachi', '{"panels":"16","plan":"visit","date":"2026-12-12","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC16
Service: Panel Cleaning & Care
Name: Lubna Shafiq
Phone: 0300 0000134
Area: Defence Phase 5, Karachi
Preferred date: 2026-12-12
Preferred time: Morning
Number of panels: 16
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 3,400', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Thank you. See you next time.', 'Hunain'),
  ('VS-DEMOC17', now() - interval '22 hours', now() - interval '22 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Pending', 'Yasir Mahmood', '03000000135', 'Shadman Town, Karachi', '{"panels":"11","plan":"visit","date":"2027-01-01","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOC17
Service: Panel Cleaning & Care
Name: Yasir Mahmood
Phone: 0300 0000135
Area: Shadman Town, Karachi
Preferred date: 2027-01-01
Preferred time: Afternoon
Number of panels: 11
How often: One visit
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: Rs 2,650', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOC18', now() - interval '52 hours', now() - interval '26 hours', 'booking', 'care', 'Panel Cleaning & Care', 'Confirmed', 'Sumaira Khan', '03000000136', 'Gulshan-e-Iqbal Block 2, Karachi', '{"panels":"15","plan":"quarterly","date":"2026-12-23","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOC18
Service: Panel Cleaning & Care
Name: Sumaira Khan
Phone: 0300 0000136
Area: Gulshan-e-Iqbal Block 2, Karachi
Preferred date: 2026-12-23
Preferred time: Morning
Number of panels: 15
How often: Quarterly plan
Bird-proofing (keeps pigeons from nesting under panels): No, cleaning only
Estimate: From Rs 6,000 / quarter', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Your quarterly visit is booked. The team will call 30 minutes before.', 'Hunain'),
  ('VS-DEMOH01', now() - interval '2 hours', now() - interval '2 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Nadeem Baloch', '03000000137', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric scooter","date":"2026-12-22","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOH01
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Nadeem Baloch
Phone: 0300 0000137
Area: Uthal, Lasbela
Preferred date: 2026-12-22
Preferred time: Evening
E-bike model: Electric scooter
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH02', now() - interval '20 hours', now() - interval '16 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Confirmed', 'Abdul Ghaffar', '03000000138', 'Uthal, Lasbela', '{"type":"bay","bike":"70cc electric bike","date":"2026-12-23","time":"Morning","notes":"Delivery rider, need quick charge."}'::jsonb, 'VoltSun request VS-DEMOH02
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Abdul Ghaffar
Phone: 0300 0000138
Area: Uthal, Lasbela
Preferred date: 2026-12-23
Preferred time: Morning
E-bike model: 70cc electric bike
Estimate: Rs 150
Notes: Delivery rider, need quick charge.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Bay 2 is kept for you from 9 am.', 'Hassam'),
  ('VS-DEMOH03', now() - interval '30 hours', now() - interval '30 hours', 'booking', 'charge', 'Charge: Host a station', 'Pending', 'Haji Abdul Karim', '03000000139', 'Main Bazaar, Uthal', '{"type":"host","site":"shop","space":"roof","date":"2026-12-26","time":"Afternoon","notes":"I have a general store on the main road with a big roof."}'::jsonb, 'VoltSun request VS-DEMOH03
Service: Solar E-Bike Charging
Request: Host a station
Name: Haji Abdul Karim
Phone: 0300 0000139
Area: Main Bazaar, Uthal
Preferred date: 2026-12-26
Preferred time: Afternoon
Kind of site: Shop
Space for solar panels: A roof we can use
Notes: I have a general store on the main road with a big roof.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH04', now() - interval '70 hours', now() - interval '30 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Done', 'Saeed Jamali', '03000000140', 'LUAWMS campus, Uthal', '{"type":"bay","bike":"Electric scooter","date":"2026-12-21","time":"Morning","notes":"Student at the university."}'::jsonb, 'VoltSun request VS-DEMOH04
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Saeed Jamali
Phone: 0300 0000140
Area: LUAWMS campus, Uthal
Preferred date: 2026-12-21
Preferred time: Morning
E-bike model: Electric scooter
Estimate: Rs 150
Notes: Student at the university.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Paid Rs 150 cash.', 'Thank you for charging with us.', 'Hassam'),
  ('VS-DEMOH05', now() - interval '6 hours', now() - interval '6 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Rafiq Ahmed', '03000000141', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric loader rickshaw","date":"2026-12-24","time":"Morning","notes":"Loader rickshaw, is it allowed?"}'::jsonb, 'VoltSun request VS-DEMOH05
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Rafiq Ahmed
Phone: 0300 0000141
Area: Uthal, Lasbela
Preferred date: 2026-12-24
Preferred time: Morning
E-bike model: Electric loader rickshaw
Estimate: Rs 150
Notes: Loader rickshaw, is it allowed?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH06', now() - interval '44 hours', now() - interval '44 hours', 'booking', 'charge', 'Charge: Host a station', 'Pending', 'Gul Muhammad', '03000000142', 'Bela, Lasbela', '{"type":"host","site":"fuel","space":"ground","date":"2026-12-28","notes":"Petrol pump owner, have open land."}'::jsonb, 'VoltSun request VS-DEMOH06
Service: Solar E-Bike Charging
Request: Host a station
Name: Gul Muhammad
Phone: 0300 0000142
Area: Bela, Lasbela
Preferred date: 2026-12-28
Kind of site: Fuel station
Space for solar panels: Open ground
Notes: Petrol pump owner, have open land.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH07', now() - interval '100 hours', now() - interval '20 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Done', 'Imtiaz Hussain', '03000000143', 'Uthal, Lasbela', '{"type":"bay","bike":"70cc electric bike","date":"2026-12-20","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOH07
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Imtiaz Hussain
Phone: 0300 0000143
Area: Uthal, Lasbela
Preferred date: 2026-12-20
Preferred time: Evening
E-bike model: 70cc electric bike
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Paid by wallet.', 'Charged fully. See you again.', 'Hassam'),
  ('VS-DEMOH08', now() - interval '26 hours', now() - interval '6 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Cancelled', 'Zahid Rind', '03000000144', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric scooter","date":"2026-12-22","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOH08
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Zahid Rind
Phone: 0300 0000144
Area: Uthal, Lasbela
Preferred date: 2026-12-22
Preferred time: Afternoon
E-bike model: Electric scooter
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Did not show up.', 'Cancelled. Book again when you need.', 'Hassam'),
  ('VS-DEMOH09', now() - interval '1 hours', now() - interval '1 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Murad Ali', '03000000145', 'Uthal bypass', '{"type":"bay","bike":"Electric scooter","date":"2026-12-23","time":"Evening"}'::jsonb, 'VoltSun request VS-DEMOH09
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Murad Ali
Phone: 0300 0000145
Area: Uthal bypass
Preferred date: 2026-12-23
Preferred time: Evening
E-bike model: Electric scooter
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH10', now() - interval '90 hours', now() - interval '60 hours', 'booking', 'charge', 'Charge: Host a station', 'Confirmed', 'Shabbir Ahmed', '03000000146', 'Hub Chowki', '{"type":"host","site":"shop","space":"roof","date":"2026-12-30","time":"Morning","notes":"Mobile shop near the market."}'::jsonb, 'VoltSun request VS-DEMOH10
Service: Solar E-Bike Charging
Request: Host a station
Name: Shabbir Ahmed
Phone: 0300 0000146
Area: Hub Chowki
Preferred date: 2026-12-30
Preferred time: Morning
Kind of site: Shop
Space for solar panels: A roof we can use
Notes: Mobile shop near the market.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Site visit Monday 11 am.', 'We will visit your shop on Monday to check space and sunlight.', 'Hassam'),
  ('VS-DEMOH11', now() - interval '10 hours', now() - interval '10 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Khalid Mengal', '03000000147', 'Uthal, Lasbela', '{"type":"bay","bike":"70cc electric bike","date":"2026-12-25","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOH11
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Khalid Mengal
Phone: 0300 0000147
Area: Uthal, Lasbela
Preferred date: 2026-12-25
Preferred time: Morning
E-bike model: 70cc electric bike
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH12', now() - interval '150 hours', now() - interval '30 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Done', 'Javed Iqbal', '03000000148', 'LUAWMS campus, Uthal', '{"type":"bay","bike":"Electric scooter","date":"2026-12-19","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOH12
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Javed Iqbal
Phone: 0300 0000148
Area: LUAWMS campus, Uthal
Preferred date: 2026-12-19
Preferred time: Afternoon
E-bike model: Electric scooter
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Thank you!', 'Hassam'),
  ('VS-DEMOH13', now() - interval '16 hours', now() - interval '13 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Confirmed', 'Aslam Bugti', '03000000149', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric scooter","date":"2026-12-24","time":"Evening","notes":"Night shift worker."}'::jsonb, 'VoltSun request VS-DEMOH13
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Aslam Bugti
Phone: 0300 0000149
Area: Uthal, Lasbela
Preferred date: 2026-12-24
Preferred time: Evening
E-bike model: Electric scooter
Estimate: Rs 150
Notes: Night shift worker.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Your bay is confirmed for the evening.', 'Hassam'),
  ('VS-DEMOH14', now() - interval '200 hours', now() - interval '50 hours', 'booking', 'charge', 'Charge: Host a station', 'Cancelled', 'Noor Jahan', '03000000150', 'Winder, Lasbela', '{"type":"host","site":"market","date":"2027-01-01"}'::jsonb, 'VoltSun request VS-DEMOH14
Service: Solar E-Bike Charging
Request: Host a station
Name: Noor Jahan
Phone: 0300 0000150
Area: Winder, Lasbela
Preferred date: 2027-01-01
Kind of site: Market or plaza
Space for solar panels: Not sure', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Too far for phase 1.', 'Thank you for your interest. We are starting in Uthal first and will contact you later.', 'Hassam'),
  ('VS-DEMOH15', now() - interval '13 hours', now() - interval '13 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Wahid Bux', '03000000151', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric loader rickshaw","date":"2026-12-26","time":"Morning","notes":"Two vehicles, can I book two bays?"}'::jsonb, 'VoltSun request VS-DEMOH15
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Wahid Bux
Phone: 0300 0000151
Area: Uthal, Lasbela
Preferred date: 2026-12-26
Preferred time: Morning
E-bike model: Electric loader rickshaw
Estimate: Rs 150
Notes: Two vehicles, can I book two bays?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH16', now() - interval '190 hours', now() - interval '20 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Done', 'Sajjad Lasi', '03000000152', 'Uthal, Lasbela', '{"type":"bay","bike":"70cc electric bike","date":"2026-12-18","time":"Morning"}'::jsonb, 'VoltSun request VS-DEMOH16
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Sajjad Lasi
Phone: 0300 0000152
Area: Uthal, Lasbela
Preferred date: 2026-12-18
Preferred time: Morning
E-bike model: 70cc electric bike
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Asked for a shade for waiting.', 'Thanks for the feedback.', 'Hassam'),
  ('VS-DEMOH17', now() - interval '5 hours', now() - interval '5 hours', 'booking', 'charge', 'Charge: Charge my e-bike', 'Pending', 'Tariq Brohi', '03000000153', 'Uthal, Lasbela', '{"type":"bay","bike":"Electric scooter","date":"2026-12-27","time":"Afternoon"}'::jsonb, 'VoltSun request VS-DEMOH17
Service: Solar E-Bike Charging
Request: Charge my e-bike
Name: Tariq Brohi
Phone: 0300 0000153
Area: Uthal, Lasbela
Preferred date: 2026-12-27
Preferred time: Afternoon
E-bike model: Electric scooter
Estimate: Rs 150', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOH18', now() - interval '3 hours', now() - interval '3 hours', 'booking', 'charge', 'Charge: Host a station', 'Pending', 'Muhammad Younis', '03000000154', 'Uthal Bazaar', '{"type":"host","site":"other","space":"ground","date":"2026-12-29","time":"Afternoon","notes":"Hotel with parking at the front."}'::jsonb, 'VoltSun request VS-DEMOH18
Service: Solar E-Bike Charging
Request: Host a station
Name: Muhammad Younis
Phone: 0300 0000154
Area: Uthal Bazaar
Preferred date: 2026-12-29
Preferred time: Afternoon
Kind of site: Other
Space for solar panels: Open ground
Notes: Hotel with parking at the front.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON01', now() - interval '2 hours', now() - interval '2 hours', 'booking', 'connect', 'Connect: A charging slot', 'Pending', 'Sarah Malik', '03000000155', 'Clifton, Karachi', '{"type":"station","station":"A","model":"Electric SUV","plug":"CCS2","date":"2026-12-23","slot":"10 am to 12 pm","kwh":"30"}'::jsonb, 'VoltSun request VS-DEMON01
Service: EV Connect
Request: A charging slot
Name: Sarah Malik
Phone: 0300 0000155
Area: Clifton, Karachi
Station: Sample station A, Clifton
Vehicle model: Electric SUV
Connector: CCS2
Date: 2026-12-23
Time slot: 10 am to 12 pm
Energy needed in kWh: 30
Estimate: Rs 2,850', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON02', now() - interval '9 hours', now() - interval '7 hours', 'booking', 'connect', 'Connect: A charging slot', 'Confirmed', 'Omar Farooq', '03000000156', 'Super Highway, Karachi', '{"type":"station","station":"B","model":"Electric sedan","plug":"CCS2","date":"2026-12-22","slot":"6 to 8 pm","kwh":"45"}'::jsonb, 'VoltSun request VS-DEMON02
Service: EV Connect
Request: A charging slot
Name: Omar Farooq
Phone: 0300 0000156
Area: Super Highway, Karachi
Station: Sample station B, Super Highway
Vehicle model: Electric sedan
Connector: CCS2
Date: 2026-12-22
Time slot: 6 to 8 pm
Energy needed in kWh: 45
Estimate: Rs 4,950', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Station B confirmed by phone.', 'The station has confirmed your slot. Please arrive on time.', 'Ubaid'),
  ('VS-DEMON03', now() - interval '40 hours', now() - interval '10 hours', 'booking', 'connect', 'Connect: A charging slot', 'Done', 'Hina Aslam', '03000000157', 'Saddar, Karachi', '{"type":"station","station":"E","model":"Electric hatchback","plug":"GB/T","date":"2026-12-21","slot":"2 to 4 pm","kwh":"20"}'::jsonb, 'VoltSun request VS-DEMON03
Service: EV Connect
Request: A charging slot
Name: Hina Aslam
Phone: 0300 0000157
Area: Saddar, Karachi
Station: Sample station E, Saddar
Vehicle model: Electric hatchback
Connector: GB/T
Date: 2026-12-21
Time slot: 2 to 4 pm
Energy needed in kWh: 20
Estimate: Rs 1,900', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Completed, 21 kWh.', 'Thank you for charging through EV Connect.', 'Ubaid'),
  ('VS-DEMON04', now() - interval '7 hours', now() - interval '7 hours', 'booking', 'connect', 'Connect: A charging slot', 'Pending', 'Ali Haider', '03000000158', 'Shahrah-e-Faisal, Karachi', '{"type":"station","station":"C","model":"Plug-in hybrid","plug":"Type 2","date":"2026-12-24","slot":"8 to 10 am","kwh":"12"}'::jsonb, 'VoltSun request VS-DEMON04
Service: EV Connect
Request: A charging slot
Name: Ali Haider
Phone: 0300 0000158
Area: Shahrah-e-Faisal, Karachi
Station: Sample station C, Shahrah-e-Faisal
Vehicle model: Plug-in hybrid
Connector: Type 2
Date: 2026-12-24
Time slot: 8 to 10 am
Energy needed in kWh: 12
Estimate: Rs 960', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON05', now() - interval '20 hours', now() - interval '5 hours', 'booking', 'connect', 'Connect: A charging slot', 'Cancelled', 'Zainab Hussain', '03000000159', 'Clifton, Karachi', '{"type":"station","station":"A","model":"Electric SUV","plug":"CCS2","date":"2026-12-22","slot":"4 to 6 pm","kwh":"35"}'::jsonb, 'VoltSun request VS-DEMON05
Service: EV Connect
Request: A charging slot
Name: Zainab Hussain
Phone: 0300 0000159
Area: Clifton, Karachi
Station: Sample station A, Clifton
Vehicle model: Electric SUV
Connector: CCS2
Date: 2026-12-22
Time slot: 4 to 6 pm
Energy needed in kWh: 35
Estimate: Rs 3,325', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Customer cancelled.', 'Cancelled as you asked.', 'Ubaid'),
  ('VS-DEMON06', now() - interval '1 hours', now() - interval '1 hours', 'booking', 'connect', 'Connect: A charging slot', 'Pending', 'Fahad Mirza', '03000000160', 'Saddar, Karachi', '{"type":"station","station":"E","model":"Electric sedan","plug":"GB/T","date":"2026-12-25","slot":"12 to 2 pm"}'::jsonb, 'VoltSun request VS-DEMON06
Service: EV Connect
Request: A charging slot
Name: Fahad Mirza
Phone: 0300 0000160
Area: Saddar, Karachi
Station: Sample station E, Saddar
Vehicle model: Electric sedan
Connector: GB/T
Date: 2026-12-25
Time slot: 12 to 2 pm
Estimate: Station rate per kWh', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON07', now() - interval '30 hours', now() - interval '2 hours', 'booking', 'connect', 'Connect: Mobile charging', 'Done', 'Bushra Kamal', '03000000161', 'Shahrah-e-Faisal, Karachi', '{"type":"mobile","where":"Near Nursery flyover, Shahrah-e-Faisal","battery":"4","model":"Electric SUV","plug":"CCS2"}'::jsonb, 'VoltSun request VS-DEMON07
Service: EV Connect
Request: Mobile charging
Name: Bushra Kamal
Phone: 0300 0000161
Area: Shahrah-e-Faisal, Karachi
Where are you: Near Nursery flyover, Shahrah-e-Faisal
Battery left (%): 4
Vehicle model: Electric SUV
Connector: CCS2
Estimate: Set by the partner', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Partner van 2, 15 kWh.', 'The partner reached you in 35 minutes. Thank you for your patience.', 'Ubaid'),
  ('VS-DEMON08', now() - interval '0.5 hours', now() - interval '0.5 hours', 'booking', 'connect', 'Connect: Mobile charging', 'Pending', 'Asad Rehman', '03000000162', 'DHA Phase 7, Karachi', '{"type":"mobile","where":"Khayaban-e-Ittehad, opposite the park","battery":"2","model":"Electric hatchback","plug":"Type 2"}'::jsonb, 'VoltSun request VS-DEMON08
Service: EV Connect
Request: Mobile charging
Name: Asad Rehman
Phone: 0300 0000162
Area: DHA Phase 7, Karachi
Where are you: Khayaban-e-Ittehad, opposite the park
Battery left (%): 2
Vehicle model: Electric hatchback
Connector: Type 2
Estimate: Set by the partner', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON09', now() - interval '3 hours', now() - interval '2.7 hours', 'booking', 'connect', 'Connect: Mobile charging', 'Confirmed', 'Mahnoor Iqbal', '03000000163', 'Lyari Expressway, Karachi', '{"type":"mobile","where":"Lyari Expressway, near Mauripur exit","battery":"6","model":"Electric sedan","plug":"CCS2"}'::jsonb, 'VoltSun request VS-DEMON09
Service: EV Connect
Request: Mobile charging
Name: Mahnoor Iqbal
Phone: 0300 0000163
Area: Lyari Expressway, Karachi
Where are you: Lyari Expressway, near Mauripur exit
Battery left (%): 6
Vehicle model: Electric sedan
Connector: CCS2
Estimate: Set by the partner', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Assigned to mobile partner.', 'A partner is on the way and will call you in 10 minutes.', 'Ubaid'),
  ('VS-DEMON10', now() - interval '50 hours', now() - interval '1 hours', 'booking', 'connect', 'Connect: Mobile charging', 'Cancelled', 'Talha Siddiqui', '03000000164', 'Gulshan-e-Iqbal, Karachi', '{"type":"mobile","where":"Rashid Minhas Road, near the hospital","battery":"8","model":"Electric SUV","plug":"CCS2"}'::jsonb, 'VoltSun request VS-DEMON10
Service: EV Connect
Request: Mobile charging
Name: Talha Siddiqui
Phone: 0300 0000164
Area: Gulshan-e-Iqbal, Karachi
Where are you: Rashid Minhas Road, near the hospital
Battery left (%): 8
Vehicle model: Electric SUV
Connector: CCS2
Estimate: Set by the partner', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | No partner free at night.', 'Sorry, no partner was free near you at that time.', 'Ubaid'),
  ('VS-DEMON11', now() - interval '5 hours', now() - interval '5 hours', 'booking', 'connect', 'Connect: An EV technician', 'Pending', 'Raheel Anjum', '03000000165', 'PECHS, Karachi', '{"type":"technician","fault":"Battery or BMS warning","model":"Electric hatchback","problem":"Battery warning light came on and range dropped by half."}'::jsonb, 'VoltSun request VS-DEMON11
Service: EV Connect
Request: An EV technician
Name: Raheel Anjum
Phone: 0300 0000165
Area: PECHS, Karachi
Fault type: Battery or BMS warning
Vehicle model: Electric hatchback
Describe the problem: Battery warning light came on and range dropped by half.
Estimate: Set by the technician', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMON12', now() - interval '26 hours', now() - interval '20 hours', 'booking', 'connect', 'Connect: An EV technician', 'Confirmed', 'Nabila Saeed', '03000000166', 'Gulistan-e-Jauhar, Karachi', '{"type":"technician","fault":"Will not charge","model":"Electric SUV","problem":"Car does not start charging at home or at the station."}'::jsonb, 'VoltSun request VS-DEMON12
Service: EV Connect
Request: An EV technician
Name: Nabila Saeed
Phone: 0300 0000166
Area: Gulistan-e-Jauhar, Karachi
Fault type: Will not charge
Vehicle model: Electric SUV
Describe the problem: Car does not start charging at home or at the station.
Estimate: Set by the technician', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Sent to technician partner.', 'A trained technician will visit tomorrow between 11 and 1. Visit charge Rs 2,500.', 'Ubaid'),
  ('VS-DEMON13', now() - interval '120 hours', now() - interval '30 hours', 'booking', 'connect', 'Connect: An EV technician', 'Done', 'Shoaib Akhtar', '03000000167', 'Korangi, Karachi', '{"type":"technician","fault":"Motor or controller fault","model":"Electric loader rickshaw","problem":"Motor makes a noise and loses power on slopes."}'::jsonb, 'VoltSun request VS-DEMON13
Service: EV Connect
Request: An EV technician
Name: Shoaib Akhtar
Phone: 0300 0000167
Area: Korangi, Karachi
Fault type: Motor or controller fault
Vehicle model: Electric loader rickshaw
Describe the problem: Motor makes a noise and loses power on slopes.
Estimate: Set by the technician', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Controller connector replaced.', 'Fixed: the controller connector was loose.', 'Ubaid'),
  ('VS-DEMON14', now() - interval '12 hours', now() - interval '12 hours', 'booking', 'connect', 'Connect: An EV technician', 'Pending', 'Erum Nawaz', '03000000168', 'Clifton, Karachi', '{"type":"technician","fault":"Warning light or error code","model":"Plug-in hybrid","problem":"Error code on the screen after the last rain."}'::jsonb, 'VoltSun request VS-DEMON14
Service: EV Connect
Request: An EV technician
Name: Erum Nawaz
Phone: 0300 0000168
Area: Clifton, Karachi
Fault type: Warning light or error code
Vehicle model: Plug-in hybrid
Describe the problem: Error code on the screen after the last rain.
Estimate: Set by the technician', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOP01', now() - interval '6 hours', now() - interval '6 hours', 'partner', 'connect', 'Partner application: Charging station owner', 'Waiting for review', 'Kashif Nawaz', '03000000169', 'Tariq Road, Karachi', '{"partner":"station","biz":"Green Plug Point","person":"Kashif Nawaz","city":"Tariq Road, Karachi","site":"Plot 12, Tariq Road","plugs":["CCS2","Type 2"],"kw":"60","rate":"95","hours":"8 am to 11 pm"}'::jsonb, 'EV Connect partner application VS-DEMOP01
Type: Charging station owner
Business: Green Plug Point
Contact person: Kashif Nawaz
Mobile: 0300 0000169
City and area: Tariq Road, Karachi
Station address: Plot 12, Tariq Road
Connectors: CCS2, Type 2
Charger power: 60
Rate per kWh: 95
Opening hours: 8 am to 11 pm
Documents: None attached yet', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOP02', now() - interval '20 hours', now() - interval '20 hours', 'partner', 'connect', 'Partner application: Mobile charging provider', 'Waiting for review', 'Saad Ullah', '03000000170', 'Karachi', '{"partner":"mobile","biz":"Rescue Charge Karachi","person":"Saad Ullah","city":"Karachi","units":"2","plugs":["CCS2"],"cover":"Clifton, DHA and Saddar","fee":"3500"}'::jsonb, 'EV Connect partner application VS-DEMOP02
Type: Mobile charging provider
Business: Rescue Charge Karachi
Contact person: Saad Ullah
Mobile: 0300 0000170
City and area: Karachi
Charging vans or units: 2
Connectors: CCS2
Areas you cover: Clifton, DHA and Saddar
Your service charge: 3500
Documents: None attached yet', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOP03', now() - interval '30 hours', now() - interval '30 hours', 'partner', 'connect', 'Partner application: Technician or workshop', 'Waiting for review', 'Arif Hussain', '03000000171', 'Korangi, Karachi', '{"partner":"tech","biz":"Arif EV Workshop","person":"Arif Hussain","city":"Korangi, Karachi","skills":["Diagnostics","Motor and controller"],"years":"3","training":"Two-week EV course, 2025","cover":"Korangi and Landhi","visit":"2000"}'::jsonb, 'EV Connect partner application VS-DEMOP03
Type: Technician or workshop
Business: Arif EV Workshop
Contact person: Arif Hussain
Mobile: 0300 0000171
City and area: Korangi, Karachi
Skills: Diagnostics, Motor and controller
Years of EV experience: 3
Training or certificates: Two-week EV course, 2025
Areas you cover: Korangi and Landhi
Visit charge: 2000
Documents: None attached yet', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Ask for training certificate photo.', null, null),
  ('VS-DEMOP04', now() - interval '150 hours', now() - interval '50 hours', 'partner', 'connect', 'Partner application: Charging station owner', 'Rejected', 'Nasir Khan', '03000000172', 'Super Highway, Karachi', '{"partner":"station","biz":"Highway EV Stop","person":"Nasir Khan","city":"Super Highway, Karachi","site":"Near toll plaza, Super Highway","plugs":["CCS2"],"kw":"120","rate":"110","hours":"Open 24 hours"}'::jsonb, 'EV Connect partner application VS-DEMOP04
Type: Charging station owner
Business: Highway EV Stop
Contact person: Nasir Khan
Mobile: 0300 0000172
City and area: Super Highway, Karachi
Station address: Near toll plaza, Super Highway
Connectors: CCS2
Charger power: 120
Rate per kWh: 110
Opening hours: Open 24 hours
Documents: None attached yet', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Certificates missing.', 'We could not verify the charger certificates. Please apply again with the papers.', 'Ubaid'),
  ('VS-DEMOP05', now() - interval '3 hours', now() - interval '3 hours', 'partner', 'connect', 'Partner application: Technician or workshop', 'Waiting for review', 'Faraz Ahmed', '03000000173', 'Gulshan-e-Iqbal, Karachi', '{"partner":"tech","biz":"Faraz Auto Electric","person":"Faraz Ahmed","city":"Gulshan-e-Iqbal, Karachi","skills":["Battery and BMS","Charging systems"],"years":"5","training":"Diploma in electrical engineering","cover":"Gulshan and Jauhar","visit":"2500"}'::jsonb, 'EV Connect partner application VS-DEMOP05
Type: Technician or workshop
Business: Faraz Auto Electric
Contact person: Faraz Ahmed
Mobile: 0300 0000173
City and area: Gulshan-e-Iqbal, Karachi
Skills: Battery and BMS, Charging systems
Years of EV experience: 5
Training or certificates: Diploma in electrical engineering
Areas you cover: Gulshan and Jauhar
Visit charge: 2500
Documents: None attached yet', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOR01', now() - interval '8 hours', now() - interval '8 hours', 'report', 'connect', 'Wrong information report', 'Received', null, null, null, '{"station":"B","what":"Rate per kWh","note":"The rate is now Rs 120."}'::jsonb, 'EV Connect report VS-DEMOR01
Station: Sample station B, Super Highway
Wrong: Rate per kWh
Details: The rate is now Rs 120.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOR02', now() - interval '60 hours', now() - interval '20 hours', 'report', 'connect', 'Wrong information report', 'Done', null, null, null, '{"station":"D","what":"The station has closed","note":"Shop is closed for renovation."}'::jsonb, 'EV Connect report VS-DEMOR02
Station: Sample station D, Gulshan-e-Iqbal
Wrong: The station has closed
Details: Shop is closed for renovation.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql. | Listing updated.', null, 'Ubaid'),
  ('VS-DEMOR03', now() - interval '2 hours', now() - interval '2 hours', 'report', 'connect', 'Wrong information report', 'Received', null, null, null, '{"station":"C","what":"Opening hours","note":"Opens at 10 am, not 9."}'::jsonb, 'EV Connect report VS-DEMOR03
Station: Sample station C, Shahrah-e-Faisal
Wrong: Opening hours
Details: Opens at 10 am, not 9.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOQI1', now() - interval '40 hours', now() - interval '10 hours', 'contact', 'install', 'Question: Install', 'Done', 'Naveed Akhtar', '03000000177', null, '{"topic":"Solar & Wind Installation"}'::jsonb, 'Question for Solar & Wind Installation
From: Naveed Akhtar
Mobile: 0300 0000177

Do I need permission from K-Electric for net metering?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Yes. We prepare and submit the net metering file for you after installation.', 'Umer'),
  ('VS-DEMOQI2', now() - interval '4 hours', now() - interval '4 hours', 'contact', 'install', 'Question: Install', 'Received', 'Shazia Parveen', '03000000178', null, '{"topic":"Solar & Wind Installation"}'::jsonb, 'Question for Solar & Wind Installation
From: Shazia Parveen
Mobile: 0300 0000178

Can a 5 kW system run my 1.5 ton inverter AC in the day?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOQC1', now() - interval '70 hours', now() - interval '10 hours', 'contact', 'care', 'Question: Care', 'Done', 'Arsalan Javed', '03000000179', null, '{"topic":"Panel Cleaning & Care"}'::jsonb, 'Question for Panel Cleaning & Care
From: Arsalan Javed
Mobile: 0300 0000179

How often should panels be cleaned in Karachi?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Usually every 4 to 6 weeks, more often near construction or the sea.', 'Hunain'),
  ('VS-DEMOQC2', now() - interval '6 hours', now() - interval '6 hours', 'contact', 'care', 'Question: Care', 'Received', 'Rukhsana Bibi', '03000000180', null, '{"topic":"Panel Cleaning & Care"}'::jsonb, 'Question for Panel Cleaning & Care
From: Rukhsana Bibi
Mobile: 0300 0000180

Do you use soap? I heard it damages the panels.', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOQH1', now() - interval '3 hours', now() - interval '3 hours', 'contact', 'charge', 'Question: Charge', 'Received', 'Imran Jatoi', '03000000181', null, '{"topic":"Solar E-Bike Charging"}'::jsonb, 'Question for Solar E-Bike Charging
From: Imran Jatoi
Mobile: 0300 0000181

How long does a full charge take at the station?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOQH2', now() - interval '50 hours', now() - interval '10 hours', 'contact', 'charge', 'Question: Charge', 'Done', 'Saleem Khoso', '03000000182', null, '{"topic":"Solar E-Bike Charging"}'::jsonb, 'Question for Solar E-Bike Charging
From: Saleem Khoso
Mobile: 0300 0000182

Will the station work at night?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Yes. The battery stores solar energy, so the bays work after sunset too.', 'Hassam'),
  ('VS-DEMOQN1', now() - interval '9 hours', now() - interval '9 hours', 'contact', 'connect', 'Question: Connect', 'Received', 'Maryam Shah', '03000000183', null, '{"topic":"EV Connect"}'::jsonb, 'Question for EV Connect
From: Maryam Shah
Mobile: 0300 0000183

Can EV Connect find a technician for a plug-in hybrid?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOQN2', now() - interval '90 hours', now() - interval '10 hours', 'contact', 'connect', 'Question: Connect', 'Done', 'Bilal Chaudhry', '03000000184', null, '{"topic":"EV Connect"}'::jsonb, 'Question for EV Connect
From: Bilal Chaudhry
Mobile: 0300 0000184

How do partners get paid for bookings?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'Partners are paid by the customer directly. EV Connect takes a small commission on bookings.', 'Ubaid'),
  ('VS-DEMOG01', now() - interval '12 hours', now() - interval '12 hours', 'contact', null, 'Message: Working with VoltSun', 'Received', 'Hassan Raza', '03000000185', null, '{"topic":"Working with VoltSun"}'::jsonb, 'Message for VoltSun
From: Hassan Raza
Mobile: 0300 0000185
Topic: Working with VoltSun

I am an electrician. Are you hiring?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', null, null),
  ('VS-DEMOG02', now() - interval '100 hours', now() - interval '10 hours', 'contact', null, 'Message: Something else', 'Done', 'Sidra Malik', '03000000186', null, '{"topic":"Something else"}'::jsonb, 'Message for VoltSun
From: Sidra Malik
Mobile: 0300 0000186
Topic: Something else

Is VoltSun open on Sundays?', 'DEMO data for practice, not a real customer. Remove with supabase/demo-remove.sql.', 'VoltSun is a student project and not open yet. We will share hours at launch.', 'Hunain');

alter table public.requests enable trigger on_new_request;

commit;

-- Check: demo requests per service and status
select coalesce(service, 'general') as service, status, count(*) from public.requests
where id like 'VS-DEMO%' group by 1, 2 order by 1, 2;
