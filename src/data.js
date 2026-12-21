// All content comes from the four members' reports and slides.
// Change a price or a name here and it updates across the site.

export const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`

export const services = [
  {
    id: 'install',
    path: '/install',
    pages: [['idea', 'The idea'], ['wind', 'Wind turbines'], ['feasibility', 'Feasibility'], ['plan', 'Business plan']],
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
    pages: [['idea', 'The idea'], ['feasibility', 'Feasibility'], ['plan', 'Business plan']],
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
    pages: [['idea', 'The idea'], ['feasibility', 'Feasibility'], ['plan', 'Business plan']],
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
    pages: [['idea', 'The idea'], ['app', 'The app'], ['feasibility', 'Feasibility'], ['plan', 'Business plan']],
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
  { id: '3', label: '3 kW', kw: 3, type: 'On-grid', low: 306000, high: 374000 },
  { id: '5', label: '5 kW', kw: 5, type: 'On-grid', low: 396000, high: 484000 },
  { id: '6', label: '6 kW', kw: 6, type: 'On-grid', low: 465000, high: 568000 },
  { id: '10', label: '10 kW', kw: 10, type: 'On-grid', low: 734000, high: 897000 },
  { id: '5h', label: '5 kW + 5.1 kWh battery', kw: 5, type: 'Hybrid', about: 660000 },
  { id: '10h', label: '10 kW + 10.2 kWh battery', kw: 10, type: 'Hybrid', about: 1410000 },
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

/* A live estimate for the booking form. Returns null when there is no price to show. */
export function estimate(service, v) {
  if (service === 'care') {
    const n = Number(v.panels) || 0
    if (!n) return null
    const plan = v.plan || 'visit'
    const extra = Math.max(0, n - care.included)
    const base = plan === 'visit' ? care.visit + extra * care.extraPanel : care[plan]
    const per = { visit: '', monthly: ' / month', quarterly: ' / quarter' }[plan]
    const from = plan !== 'visit' && extra > 0 ? 'From ' : ''
    return { price: `${from}${rs(base)}${per}`, note: v.birds ? `Plus bird-proofing from ${rs(care.birdproof)}, paid once.` : 'Proposed price, confirmed before the visit.' }
  }
  if (service === 'install') {
    const s = solarSystems.find((x) => x.id === v.size)
    if (!s) return { price: 'After a site survey', note: 'We quote in writing once we have seen the site.' }
    return { price: s.about ? `About ${rs(s.about)}` : `${rs(s.low)} to ${s.high.toLocaleString('en-US')}`, note: 'Market estimate, November 2026. Your quotation may differ.' }
  }
  if (service === 'charge') return v.type === 'host' ? null : { price: rs(station.price), note: 'Trial price for one charge.' }
  return { price: 'Set by the partner', note: 'You see the rate before you confirm.' }
}
