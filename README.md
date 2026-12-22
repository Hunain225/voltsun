# VoltSun

Solar installation, panel cleaning, solar e-bike charging and EV support in one website.
A group project for the Entrepreneurship course at SMIU.

| Page | Venture | Lead |
| --- | --- | --- |
| `/install` | Solar and wind installation | Syed Umer Shah |
| `/care` | Panel cleaning and care | Hunain Naveed |
| `/charge` | Solar e-bike charging station | Hassam Ali |
| `/connect` | EV Connect | Ubaid Raza |
| `/plan` | Combined business plan | Everyone |
| `/book` | One booking form for all services | Everyone |
| `/requests` | Requests saved in this browser | Everyone |
| `/credits` | Photo credits and licences | Everyone |
| `/about`, `/contact`, `/faq`, `/policies` | About us, contact, questions, privacy and terms | Everyone |

Every service has inner pages listed in `src/data.js` (`pages`). Panel Care, Charging and
EV Connect have `/idea`, `/feasibility` and `/plan`. Installation has `/install/idea` and
`/install/wind`. EV Connect adds `/connect/app` and `/connect/partners`.

## Run it

```
npm install
npm run dev
```

`npm run build` writes the finished site to `dist`.

## Change something

- Prices and names: `src/data.js`
- Text of the idea, feasibility and plan pages: one file per service in `src/content`
- Main pages: `src/pages`
- Calculators and other interactive parts: `src/components/Toys.jsx`
- Photos: `public/photos`, with credits in `src/content/photos.json`
- Public WhatsApp number: `contact.whatsapp` in `src/data.js`. Leave it empty until the team has one.

## Database and team page

Bookings, partner applications, reports and messages go to a Supabase database when two
environment variables are set (in Vercel, and in `.env.local` for your own computer):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_KEY=sb_publishable_...
```

Without them the site still works, and requests stay in the visitor's browser.

Setting up or upgrading the database: open Supabase, SQL Editor, New query, paste all of
`supabase/schema.sql` and Run. It is safe to run again after this file changes.

The team page is at `/team` (link: Team login, in the footer). Each member:

1. gets a login in Supabase: Authentication, Users, Add user, with Auto Confirm ticked;
2. is added to the team list in the SQL Editor, with the service they look after
   (`install`, `care`, `charge`, `connect`, or `null` for all):

   ```sql
   insert into public.team (email, name, service) values ('their@email.com', 'Name', 'care')
     on conflict (email) do update set name = excluded.name, service = excluded.service;
   ```

On the team page members see their own service first, confirm or finish requests in one
click, write a reply that the customer sees in My requests, keep private notes, open partner
documents, message the customer on WhatsApp, and download the list for Excel.

## Good to know

- Prices and projections are planning figures from our reports.
- Stations on the EV Connect page are samples.
- Sign-ups are turned off in Supabase, so only accounts the team creates can sign in.
- Never put the Supabase secret key or database password in this repository.
