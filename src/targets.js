import { care, partnerFees, solarSystems, station } from './data.js'

// EV Connect partner applications (not installers, suppliers and others from /partners)
const evPartner = (r) => r.kind === 'partner' && ['station', 'tech', 'technician', 'mobile'].includes(r.details?.partner)

// Targets for each member's dashboard. A target ("goal") comes from that member's own
// feasibility study or business plan where it gave a number; where it did not, the goal is
// empty and the member sets one. Progress is counted from the requests in the dashboard.

const isDate = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x)
// When a job happened: the booked day if there is one, otherwise when its status last changed
const doneAt = (r) => (isDate(r.details?.date) ? r.details.date : r.updated_at)
const changed = (r) => r.updated_at
const made = (r) => r.created_at

const booking = (svc, type) => (r) => r.kind === 'booking' && r.service === svc && (!type || (r.details?.type ?? '') === type)
const done = (test) => (r) => test(r) && r.status === 'Done'

function careIncome(r) {
  const n = Number(r.details?.panels) || 0
  const plan = r.details?.plan || 'visit'
  const base = plan === 'visit' ? care.visit + Math.max(0, n - care.included) * care.extraPanel : care[plan] ?? care.visit
  return base + (r.details?.birds ? care.birdproof : 0)
}
const hoursOf = (r) => Math.min(12, Math.max(1, Number(r.details?.hours) || 1))
const system = (r) => solarSystems.find((s) => s.id === r.details?.size)
const jobValue = (r) => {
  const s = system(r)
  return s ? s.about ?? (s.low + s.high) / 2 : 0
}

/*
  Each metric: id, label, unit ('count', 'rs' or 'kw'), period ('month': counted per month,
  'total': running total up to the end of the month), pick (which requests count), amount
  (default 1 each), at (which date places it in a month), goal from the plan (or null),
  mark (a second line on the chart, such as costs), how (what is counted), source.
*/
export const metrics = {
  care: [
    {
      id: 'visits', label: 'Cleaning visits done', unit: 'count', period: 'month', at: doneAt,
      pick: done(booking('care')), goal: 60,
      mark: { value: 59, label: 'Costs covered' },
      how: 'Care bookings marked Done, by visit date.',
      source: 'Care plan: 60 or more visits a month by day 90. Costs are covered at about 59 visits.',
    },
    {
      id: 'income', label: 'Income from finished visits', unit: 'rs', period: 'month', at: doneAt,
      pick: done(booking('care')), amount: careIncome, goal: 201000,
      mark: { value: 130000, label: 'Monthly costs' },
      how: 'Price of each Done booking from the price list: visit, plan and bird-proofing.',
      source: 'Care plan: one team earns about Rs 201,000 a month against Rs 130,000 of costs.',
    },
    {
      id: 'plans', label: 'Monthly plan customers', unit: 'count', period: 'total', at: changed,
      pick: (r) => booking('care')(r) && r.details?.plan === 'monthly' && ['Confirmed', 'Done'].includes(r.status), goal: 25,
      how: 'Care bookings on the monthly plan that are Confirmed or Done, running total.',
      source: 'Care plan: 25 monthly plan customers for one team.',
    },
    {
      id: 'birds', label: 'Bird-proofing jobs', unit: 'count', period: 'month', at: doneAt,
      pick: (r) => done(booking('care'))(r) && Boolean(r.details?.birds), goal: 3,
      how: 'Done care bookings that included bird-proofing.',
      source: 'Care plan: 3 bird-proofing jobs a month.',
    },
  ],
  charge: [
    {
      id: 'charges', label: 'Charging hours sold', unit: 'count', period: 'month', at: doneAt,
      pick: done(booking('charge', 'bay')), amount: hoursOf, goal: 10 * station.days,
      mark: { value: 7 * station.days, label: 'Pilot pass (7 a day)' },
      how: 'Hours booked on e-bike bay bookings marked Done (1 hour if not given).',
      source: `Charge plan: 10 paid charges a day over ${station.days} days, counted as one hour each. The pilot passes at 7 a day.`,
    },
    {
      id: 'income', label: 'Income from charging', unit: 'rs', period: 'month', at: doneAt,
      pick: done(booking('charge', 'bay')), amount: (r) => hoursOf(r) * station.price, goal: 10 * station.days * station.price,
      mark: { value: station.monthlyCost, label: 'Running costs' },
      how: `Rs ${station.price} an hour for each Done bay booking.`,
      source: `Charge plan: Rs ${station.price} an hour. Running costs are about Rs ${station.monthlyCost.toLocaleString('en-US')} a month.`,
    },
    {
      id: 'owners', label: 'Site owners spoken to', unit: 'count', period: 'total', at: made,
      pick: booking('charge', 'host'), goal: 5,
      how: 'Every "Host a station" request, running total.',
      source: 'Charge feasibility: talk to 5 to 10 site owners.',
    },
    {
      id: 'sites', label: 'Sites agreed for a trial', unit: 'count', period: 'total', at: changed,
      pick: (r) => booking('charge', 'host')(r) && ['Confirmed', 'Done'].includes(r.status), goal: 1,
      how: '"Host a station" requests that are Confirmed or Done.',
      source: 'Charge feasibility: one location agrees to a trial.',
    },
  ],
  install: [
    {
      id: 'surveys', label: 'Site surveys booked', unit: 'count', period: 'month', at: doneAt,
      pick: (r) => booking('install')(r) && ['Confirmed', 'Done'].includes(r.status), goal: null,
      how: 'Install bookings that are Confirmed or Done, by requested date.',
    },
    {
      id: 'installs', label: 'Systems installed', unit: 'count', period: 'month', at: doneAt,
      pick: done(booking('install')), goal: null,
      how: 'Install bookings marked Done.',
    },
    {
      id: 'kw', label: 'Solar power installed', unit: 'kw', period: 'month', at: doneAt,
      pick: done(booking('install')), amount: (r) => system(r)?.kw ?? 0, goal: null,
      how: 'kW of each Done booking, from the system the customer chose. Wind and "not sure" count as 0.',
    },
    {
      id: 'value', label: 'Value of finished jobs', unit: 'rs', period: 'month', at: doneAt,
      pick: done(booking('install')), amount: jobValue, goal: null,
      how: 'Middle of the market estimate for each Done booking. A guide, not your real invoices.',
    },
  ],
  connect: [
    {
      id: 'requests', label: 'Requests from drivers', unit: 'count', period: 'month', at: made,
      pick: booking('connect'), goal: null,
      how: 'Every Connect booking (slots, mobile charging, technicians), by the day it arrived.',
    },
    {
      id: 'bookings', label: 'Bookings completed', unit: 'count', period: 'month', at: changed,
      pick: done(booking('connect')), goal: null,
      how: 'Connect bookings marked Done.',
    },
    {
      id: 'partners', label: 'Partners on the website', unit: 'count', period: 'total', at: changed,
      pick: (r) => evPartner(r) && ['Listed', 'Verified'].includes(r.status), goal: null,
      how: 'Partner applications marked Listed or Verified, running total.',
    },
    {
      id: 'verified', label: 'Verified partners', unit: 'count', period: 'total', at: changed,
      pick: (r) => evPartner(r) && r.status === 'Verified', goal: null,
      how: 'Partners whose documents and site visit have been checked, running total.',
    },
    {
      id: 'fees', label: 'Onboarding fees after the pilot', unit: 'rs', period: 'month', at: changed,
      pick: (r) => evPartner(r) && ['Listed', 'Verified'].includes(r.status), amount: () => partnerFees.onboarding, goal: null,
      how: `Rs ${partnerFees.onboarding.toLocaleString('en-US')} for each partner listed that month, the proposed fee. Nothing is charged during the pilot.`,
    },
  ],
}

export const noPlan = {
  install: 'The installation plan has no number targets yet. Set your own for each line.',
  connect: 'The EV Connect plan says a pilot should measure requests, completed bookings and partners, but gives no numbers. Set your own.',
}

// The last n months as 'YYYY-MM', oldest first, ending with this month
export function months(n = 6, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
}
const ym = (t) => {
  const d = new Date(t)
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function valueIn(m, rows, month) {
  let sum = 0
  for (const r of rows) {
    if (!m.pick(r)) continue
    const at = ym(m.at(r))
    if (!at || (m.period === 'month' ? at !== month : at > month)) continue
    sum += m.amount ? m.amount(r) : 1
  }
  return sum
}

export const monthName = (key, long) => new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', { month: long ? 'long' : 'short', year: long ? 'numeric' : undefined })

export function show(unit, n) {
  if (n == null) return '–'
  if (unit === 'rs') return `Rs ${Math.round(n).toLocaleString('en-US')}`
  if (unit === 'kw') return `${Number(n.toFixed(1)).toLocaleString('en-US')} kW`
  return Math.round(n).toLocaleString('en-US')
}
export function showShort(unit, n) {
  if (unit !== 'rs') return show(unit, n)
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`
  return String(Math.round(n))
}
