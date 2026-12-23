import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// A real street map of Karachi (OpenStreetMap tiles, free with credit). Loaded only on pages that
// need it, so the rest of the site stays light.

const tiles = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const credit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const karachi = [24.89, 67.07]
const tick = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'

function base(el, opts = {}) {
  const m = L.map(el, { center: karachi, zoom: 11, scrollWheelZoom: false, zoomControl: false, ...opts })
  L.control.zoom({ position: 'bottomright' }).addTo(m)
  m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
  L.tileLayer(tiles, { attribution: credit, maxZoom: 19 }).addTo(m)
  // The page scrolls past the map until someone clicks into it
  m.on('click focus', () => m.scrollWheelZoom.enable())
  el.addEventListener('mouseleave', () => m.scrollWheelZoom.disable())
  return m
}

const where = () => new Promise((ok, no) => {
  if (!navigator.geolocation) return no(new Error('This browser cannot share a location.'))
  navigator.geolocation.getCurrentPosition(
    (p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude }),
    (e) => no(new Error(e.code === 1 ? 'Location permission was turned off. Allow it in the browser to use this.' : 'Could not find your location. Please try again.')),
    { enableHighAccuracy: true, timeout: 10000 },
  )
})

const youIcon = () => L.divIcon({ className: 'lm-you', html: '<i></i>', iconSize: [22, 22], iconAnchor: [11, 11] })

/* Station finder: pins for every station that has a location */
export default function StationMap({ list, picked, onPick, me, onMe }) {
  const box = useRef(null)
  const map = useRef(null)
  const pins = useRef(null)
  const you = useRef(null)
  const pick = useRef(onPick)
  pick.current = onPick
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const m = base(box.current)
    pins.current = L.layerGroup().addTo(m)
    map.current = m
    return () => m.remove()
  }, [])

  const placed = list.filter((s) => s.lat != null && s.lng != null)
  const ids = placed.map((s) => s.id).join()

  // Fit the view when the set of stations changes (filters), not on every pick
  useEffect(() => {
    const m = map.current
    const pts = placed.map((s) => [s.lat, s.lng])
    if (me) pts.push([me.lat, me.lng])
    if (pts.length > 1) m.fitBounds(pts, { padding: [46, 46], maxZoom: 14 })
    else if (pts.length === 1) m.setView(pts[0], 14)
  }, [ids, me]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = pins.current
    g.clearLayers()
    for (const s of placed) {
      // A listed partner is on the website but not yet checked, so it gets no tick
      const listed = s.real && s.level === 'listed'
      const cls = ['lm-pin', s.real && (listed ? 'is-listed' : 'is-real'), s.status === 'Busy' && 'is-busy', s.status === 'Offline' && 'is-off', s.id === picked && 'on'].filter(Boolean).join(' ')
      const label = listed ? '&bull;' : s.real ? tick : s.id
      const name = s.title ?? (s.real ? s.name : `Sample station ${s.id}`)
      const icon = L.divIcon({ className: 'lm-icon', html: `<span class="${cls}"><b>${label}</b></span>`, iconSize: [38, 46], iconAnchor: [19, 44] })
      L.marker([s.lat, s.lng], { icon, title: `${name}, ${s.area}`, alt: name, riseOnHover: true, zIndexOffset: s.id === picked ? 1000 : 0 })
        .on('click', () => pick.current(s.id))
        .addTo(g)
    }
    const on = placed.find((s) => s.id === picked)
    if (on) map.current.panInside([on.lat, on.lng], { padding: [60, 60] })
  }, [ids, picked]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    you.current?.remove()
    you.current = me ? L.marker([me.lat, me.lng], { icon: youIcon(), title: 'You are here', keyboard: false, zIndexOffset: 2000 }).addTo(map.current) : null
  }, [me])

  const locate = async () => {
    setBusy(true)
    setErr('')
    try { onMe(await where()) } catch (e) { setErr(e.message) }
    setBusy(false)
  }

  return (
    <div className="lm-wrap">
      <div ref={box} className="lm" role="region" aria-label="Map of charging stations in Karachi. Use the list below to pick a station." />
      <div className="lm-tools">
        <button type="button" className="lm-btn" onClick={locate} disabled={busy}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          {busy ? 'Finding you…' : me ? 'Update my location' : 'Stations near me'}
        </button>
      </div>
      {err && <p className="lm-err" role="alert">{err}</p>}
    </div>
  )
}

/* For partners: tap the map (or use your location) to mark where the station is */
export function PinPicker({ value, onChange }) {
  const box = useRef(null)
  const map = useRef(null)
  const pin = useRef(null)
  const change = useRef(onChange)
  change.current = onChange
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const put = (p, fly) => {
    const ll = [Number(p.lat.toFixed(5)), Number(p.lng.toFixed(5))]
    if (!pin.current) {
      pin.current = L.marker(ll, { draggable: true, title: 'Your station', icon: L.divIcon({ className: 'lm-icon', html: `<span class="lm-pin is-real on"><b>${tick}</b></span>`, iconSize: [38, 46], iconAnchor: [19, 44] }) }).addTo(map.current)
      pin.current.on('dragend', () => { const q = pin.current.getLatLng(); change.current({ lat: Number(q.lat.toFixed(5)), lng: Number(q.lng.toFixed(5)) }) })
    } else pin.current.setLatLng(ll)
    if (fly) map.current.setView(ll, 16)
    change.current({ lat: ll[0], lng: ll[1] })
  }

  useEffect(() => {
    const m = base(box.current)
    map.current = m
    m.on('click', (e) => put(e.latlng))
    if (value) put(value, true)
    return () => m.remove()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const locate = async () => {
    setBusy(true)
    setErr('')
    try { put(await where(), true) } catch (e) { setErr(e.message) }
    setBusy(false)
  }
  const clear = () => { pin.current?.remove(); pin.current = null; change.current(null) }

  return (
    <div className="lm-wrap lm-picker">
      <div ref={box} className="lm" role="region" aria-label="Map: tap where your station is" />
      <div className="lm-under">
        <button type="button" className="btn btn-ghost btn-sm" onClick={locate} disabled={busy}>{busy ? 'Finding you…' : 'Use my current location'}</button>
        {value && <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Remove pin</button>}
        <small>{value ? `Pin at ${value.lat}, ${value.lng}. Drag it to fine-tune.` : 'Tap the map where drivers should come. You can drag the pin after.'}</small>
      </div>
      {err && <p className="lm-err" role="alert">{err}</p>}
    </div>
  )
}
