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

## Good to know

- Prices and projections are planning figures from our reports.
- Stations on the EV Connect page are samples.
- The booking form prepares a message to share on WhatsApp. It has no backend.
