// All content comes from the four members' reports and slides.
// Change a price or a name here and it updates across the site.

export const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`

export const services = [
  {
    id: 'install',
    path: '/install',
    pages: [['idea', 'The idea'], ['wind', 'Wind turbines']],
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
    pages: [['idea', 'The idea']],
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
    pages: [['idea', 'The idea']],
    name: 'Solar E-Bike Charging',
    short: 'Charge',
    venture: 'Solar E-Bike Station',
    lead: 'Hassam Ali',
    line: 'Solar charging bays for e-bikes. Bring your own charger.',
    from: 'Rs 150 per hour',
  },
  {
    id: 'connect',
    path: '/connect',
    pages: [['idea', 'The idea'], ['app', 'The app'], ['partners', 'EV partners']],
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
export const station = { bays: 5, price: 150, days: 26, monthlyCost: 25000 } // price is per hour of charging

/* Charge: where stations could go. Uthal is the pilot; the rest are proposed spots chosen for
   heavy e-bike traffic and long routes. Positions are approximate until a site owner agrees. */
export const chargeSites = [
  { id: '1', lat: 25.8075, lng: 66.6225, name: 'Uthal', area: 'Near LUAWMS, Uthal', city: 'Lasbela', why: 'Students and riders around the university', status: 'Pilot' },
  { id: '2', lat: 25.0490, lng: 66.8900, name: 'Hub', area: 'RCD Highway, Hub', city: 'Lasbela', why: 'Stop on the Karachi to Uthal road', status: 'Planned' },
  { id: '3', lat: 24.8605, lng: 67.0300, name: 'Saddar', area: 'Saddar, Karachi', city: 'Karachi', why: 'Busy market for delivery riders', status: 'Planned' },
  { id: '4', lat: 24.9200, lng: 67.0890, name: 'Gulshan-e-Iqbal', area: 'Gulshan-e-Iqbal, Karachi', city: 'Karachi', why: 'Students and commuters', status: 'Planned' },
  { id: '5', lat: 24.8300, lng: 67.1250, name: 'Korangi', area: 'Korangi Industrial Area, Karachi', city: 'Karachi', why: 'Factory workers on shift', status: 'Planned' },
  { id: '6', lat: 24.9790, lng: 67.0600, name: 'North Karachi', area: 'North Karachi', city: 'Karachi', why: 'Dense homes with little charging', status: 'Planned' },
  { id: '7', lat: 25.1770, lng: 67.7800, name: 'M-9 Motorway', area: 'Nooriabad, M-9 Motorway', city: 'Highway', why: 'Halfway on the long Karachi to Hyderabad drive', status: 'Planned' },
  { id: '8', lat: 25.3915, lng: 68.3290, name: 'Qasimabad', area: 'Qasimabad, Hyderabad', city: 'Hyderabad', why: 'Students and shoppers', status: 'Planned' },
  { id: '9', lat: 25.3870, lng: 68.3680, name: 'Hyderabad Saddar', area: 'Saddar, Hyderabad', city: 'Hyderabad', why: 'Old city market', status: 'Planned' },
]

/* Connect: sample listings that show how the directory works. None of these stations is real. */
export const sampleStations = [
  { id: 'A', lat: 24.8138, lng: 67.0300, area: 'Clifton', place: 'Shopping area', plug: 'CCS2', kw: 60, rate: 95, status: 'Free', hours: '8 am to 11 pm', updated: 12 },
  { id: 'B', lat: 24.9690, lng: 67.1520, area: 'Super Highway', place: 'Main highway', plug: 'CCS2', kw: 120, rate: 110, status: 'Busy', hours: 'Open 24 hours', updated: 4 },
  { id: 'C', lat: 24.8628, lng: 67.0730, area: 'Shahrah-e-Faisal', place: 'Office district', plug: 'Type 2', kw: 22, rate: 80, status: 'Free', hours: '9 am to 9 pm', updated: 35 },
  { id: 'D', lat: 24.9215, lng: 67.0960, area: 'Gulshan-e-Iqbal', place: 'Residential block', plug: 'Type 2', kw: 7, rate: 70, status: 'Offline', hours: '10 am to 10 pm', updated: 190 },
  { id: 'E', lat: 24.8560, lng: 67.0235, area: 'Saddar', place: 'City centre', plug: 'GB/T', kw: 60, rate: 95, status: 'Free', hours: 'Open 24 hours', updated: 20 },
]

export const connectors = ['CCS2', 'Type 2', 'GB/T']
// Suggested as the customer types a vehicle model (Charge and EV Connect forms). Other models can still be typed.
export const evModels = ['Evee', 'Crown Electric', 'Pakzon', 'MS Jaguar', 'Metro E-Vehicles', 'Icon E']
export const slots = ['8 to 10 am', '10 am to 12 pm', '12 to 2 pm', '2 to 4 pm', '4 to 6 pm', '6 to 8 pm', '8 to 10 pm']

/* Sample technicians. Names, charges and checks are placeholders. */
export const sampleTechs = [
  { id: 'T1', area: 'Gulshan-e-Iqbal', skills: ['Diagnostics', 'Battery and BMS'], visit: 2500, check: 'Training checked' },
  { id: 'T2', area: 'PECHS', skills: ['Motor and controller', 'Diagnostics'], visit: 3000, check: 'Waiting for checks' },
  { id: 'T3', area: 'Korangi', skills: ['Charging systems', 'Power electronics'], visit: 2000, check: 'Training checked' },
]

/* Proposed partner fees, from Ubaid Raza */
export const partnerFees = { onboarding: 5000, monthly: 3000, commission: 8 }

/* Public contact number. Leave empty until the team has one: the WhatsApp button then only shares. */
export const contact = { whatsapp: '' }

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
  if (service === 'charge') {
    if (v.type === 'host') return null
    const h = Number(v.hours) || 1
    return { price: rs(station.price * h), note: `${h} ${h === 1 ? 'hour' : 'hours'} at ${rs(station.price)} an hour, the trial price. Bring your own charger and connector.` }
  }
  // EV Connect
  if (v.type === 'partner') return null
  if (v.type === 'technician') return { price: 'Set by the technician', note: 'You see the visit charge before you confirm.' }
  if (v.type === 'mobile') return { price: 'Set by the partner', note: 'You see the service charge and arrival time before you confirm.' }
  const st = sampleStations.find((x) => x.id === v.station)
  const k = Number(v.kwh)
  if (st && k > 0) return { price: rs(k * st.rate), note: `${k} kWh at the sample rate of ${rs(st.rate)} per kWh. The final bill depends on the station.` }
  return { price: 'Station rate per kWh', note: 'Pick a station and the energy you need to see an estimate.' }
}
