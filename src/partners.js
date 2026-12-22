import { useEffect, useState } from 'react'
import { getDb, online } from './db.js'

// EV Connect partners the team has approved in the dashboard. The database shares only
// business details (see verified_partners in supabase/schema.sql), never phone numbers.

const num = (x) => {
  const n = Number(String(x ?? '').replace(/[^0-9.]/g, ''))
  return n > 0 ? n : null
}
const list = (x) => (Array.isArray(x) ? x.filter(Boolean) : x ? String(x).split(/,\s*/).filter(Boolean) : [])

function shape({ id, partner, info = {}, approved_at: since }) {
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
    units: num(info.units),
    cover: info.cover || '',
    fee: num(info.fee),
    skills: list(info.skills),
    years: num(info.years),
    training: info.training || '',
    visit: num(info.visit),
    neeca: Boolean(info.neeca),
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
})
