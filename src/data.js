// All content comes from the four members' reports and slides.
// Change a price or a name here and it updates across the site.

export const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`

export const services = [
  {
    id: 'install',
    path: '/install',
    name: 'Solar & Wind Installation',
    short: 'Install',
    venture: 'SolarCare Installation',
    lead: 'Syed Umer Shah',
    line: 'Survey, design, fitting and testing of a new system.',
    from: '3 kW from Rs 306,000',
  },
  {
    id: 'care',
    path: '/care',
    name: 'Panel Cleaning & Care',
    short: 'Care',
    venture: 'SolarCare Maintenance',
    lead: 'Hunain Naveed',
    line: 'Clean panels, a safety check and a photo report.',
    from: 'Visits from Rs 2,500',
  },
  {
    id: 'charge',
    path: '/charge',
    name: 'Solar E-Bike Charging',
    short: 'Charge',
    venture: 'Solar E-Bike Station',
    lead: 'Hassam Ali',
    line: 'Five public bays that run on sunlight and a battery.',
    from: 'Rs 150 per charge',
  },
  {
    id: 'connect',
    path: '/connect',
    name: 'EV Connect',
    short: 'Connect',
    venture: 'EV Connect',
    lead: 'Ubaid Raza',
    line: 'Find a charger, call for a mobile charge or book an EV technician.',
    from: 'Partner rates per kWh',
  },
]

export const byId = Object.fromEntries(services.map((s) => [s.id, s]))

/* Install: published market estimates, Mastoor Energy, Nov 2026 */
export const solarSystems = [
  { id: '3', label: '3 kW', type: 'On-grid', low: 306000, high: 374000 },
  { id: '5', label: '5 kW', type: 'On-grid', low: 396000, high: 484000 },
  { id: '6', label: '6 kW', type: 'On-grid', low: 465000, high: 568000 },
  { id: '10', label: '10 kW', type: 'On-grid', low: 734000, high: 897000 },
  { id: '5h', label: '5 kW + 5.1 kWh battery', type: 'Hybrid', about: 660000 },
  { id: '10h', label: '10 kW + 10.2 kWh battery', type: 'Hybrid', about: 1410000 },
]

export const fiveKw = [
  ['Solar panels, 9 × 585 W', 218498, 218498],
  ['5 kW inverter', 140000, 160000],
  ['Lithium battery, 5.12 kWh', null, 200000],
  ['Mounting structure', 34222, 34222],
  ['Cables and protection', 23692, 23692],
  ['Installation and commissioning', 23692, 23692],
]

/* WindTurbine.pk, 22 Jul 2026. Turbine only. */
export const turbines = [
  ['500 W', '75,000 to 100,000'],
  ['1 kW', '160,000 to 199,000'],
  ['2 kW', '350,000 to 400,000'],
  ['3 kW', '550,000 to 600,000'],
  ['5 kW', '1,200,000 to 1,250,000'],
]

/* Care: proposed prices */
export const care = { visit: 2500, extraPanel: 150, monthly: 2000, quarterly: 6000, birdproof: 8000, included: 10 }

/* Charge */
export const station = { bays: 5, price: 150, days: 26, monthlyCost: 25000 }

/* Connect: placeholder listings that show how the directory works */
export const sampleStations = [
  { id: 'A', place: 'Shopping area', plug: 'CCS2', kw: 60, rate: 95, status: 'Free' },
  { id: 'B', place: 'Main highway', plug: 'CCS2', kw: 120, rate: 110, status: 'Busy' },
  { id: 'C', place: 'Office district', plug: 'Type 2', kw: 22, rate: 80, status: 'Free' },
  { id: 'D', place: 'Residential block', plug: 'Type 2', kw: 7, rate: 70, status: 'Free' },
  { id: 'E', place: 'City centre', plug: 'GB/T', kw: 60, rate: 95, status: 'Free' },
]
