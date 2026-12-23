import { useEffect, useState } from 'react'
import { getDb, online } from './db.js'

// EV Connect partners the team has listed or verified in the dashboard. The database shares only
// business details (see verified_partners in supabase/schema.sql), never phone numbers.
// level: 'listed' = shown on the website, 'verified' = documents and a visit checked.

const num = (x) => {
  const n = Number(String(x ?? '').replace(/[^0-9.]/g, ''))
  return n > 0 ? n : null
}
// A map position inside Pakistan, or null
const spot = (lat, lng) => {
  const a = Number(lat)
  const b = Number(lng)
  return a > 23 && a < 37.5 && b > 60 && b < 78 ? { lat: a, lng: b } : null
}

/* Reads "24.86, 67.07" or a full Google Maps link. Returns { lat, lng } or null. */
export function readPin(text) {
  const t = decodeURIComponent(String(text ?? ''))
  const m = t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? t.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2}\.\d+)/)
  if (!m) return null
  const p = spot(m[1], m[2])
  return p && { lat: Number(p.lat.toFixed(5)), lng: Number(p.lng.toFixed(5)) }
}

const list = (x) => (Array.isArray(x) ? x.filter(Boolean) : x ? String(x).split(/,\s*/).filter(Boolean) : [])

function shape({ id, partner, info = {}, level, approved_at: since }) {
  return {
    id,
    type: partner === 'tech' || partner === 'technician' ? 'tech' : partner,
    name: String(info.biz).trim(),
    area: info.city || info.cover || '',
    site: info.site || '',
    plugs: list(info.plugs),
    kw: num(info.kw),
    rate: num(info.rate),
    hours: info.hours || '',
    chargers: num(info.chargers),
    units: num(info.units),
    capacity: info.capacity || '',
    cover: info.cover || '',
    fee: num(info.fee),
    skills: list(info.skills),
    years: num(info.years),
    training: info.training || '',
    tools: info.tools || '',
    availability: info.availability || '',
    visit: num(info.visit),
    neeca: Boolean(info.neeca),
    ...spot(info.lat, info.lng),
    // Before supabase/ev-connect.sql runs, every approved partner counts as listed
    level: level === 'verified' ? 'verified' : 'listed',
    since,
  }
}

let cache = null
export function loadPartners() {
  if (!online) return Promise.resolve([])
  cache ??= (async () => {
    try {
      const db = await getDb()
      const { data, error } = await db.rpc('verified_partners')
      return error || !Array.isArray(data) ? [] : data.map(shape)
    } catch {
      return []
    }
  })()
  return cache
}

export function usePartners(enabled = true) {
  const [partners, setPartners] = useState([])
  useEffect(() => {
    if (!enabled) return
    let live = true
    loadPartners().then((p) => live && setPartners(p))
    return () => { live = false }
  }, [enabled])
  return partners
}

// A verified station in the same shape as the sample stations
export const asStation = (p) => ({
  id: p.id,
  real: true,
  name: p.name,
  area: p.area,
  place: p.site,
  plugs: p.plugs,
  plug: p.plugs.join(', ') || 'Ask the station',
  kw: p.kw,
  rate: p.rate,
  hours: p.hours || 'Ask the station',
  neeca: p.neeca,
  chargers: p.chargers,
  level: p.level,
  since: p.since,
  lat: p.lat,
  lng: p.lng,
})
