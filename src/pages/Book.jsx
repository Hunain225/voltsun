import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { byId, connectors, estimate, sampleStations, services, slots, solarSystems } from '../data.js'
import { cleanPhone, online, send } from '../db.js'
import { keep, load, newId, put } from '../requests.js'

const plugs = [['', 'Not sure'], ...connectors.map((c) => [c, c])]
const faults = ['Battery or BMS warning', 'Will not charge', 'Motor or controller fault', 'Warning light or error code', 'Other']
const choose = (list, first) => [['', first], ...list.map((x) => [x, x])]

// Questions for each service: [key, label, type, options, required, extra input props]
const asks = {
  install: [
    ['size', 'System you have in mind', 'select', [['', 'Not sure yet'], ...solarSystems.map((s) => [s.id, `${s.label}, ${s.type.toLowerCase()}`]), ['wind', 'Small wind turbine']]],
    ['units', 'Monthly units on your bill (optional)', 'number', null, false, { min: 1 }],
  ],
  care: [
    ['panels', 'Number of panels', 'number', null, true, { min: 1, max: 500 }],
    ['plan', 'How often', 'select', [['visit', 'One visit'], ['monthly', 'Monthly plan'], ['quarterly', 'Quarterly plan']]],
    ['birds', 'Bird-proof mesh', 'select', [['', 'No'], ['1', 'Yes']]],
  ],
  charge: [
    ['type', 'What do you need?', 'select', [['bay', 'Reserve a charging bay'], ['host', 'Host a station at my site']]],
    ['bike', 'E-bike model (optional)', 'text'],
  ],
  station: [
    ['station', 'Station', 'select', [['', 'Any station near me'], ...sampleStations.filter((s) => s.status !== 'Offline').map((s) => [s.id, `Sample station ${s.id}, ${s.area}`])]],
    ['model', 'Vehicle model', 'text', null, true],
    ['plug', 'Connector', 'select', plugs],
    ['date', 'Date', 'date', null, true],
    ['slot', 'Time slot', 'select', choose(slots, 'Choose a slot'), true],
    ['kwh', 'Energy needed in kWh (optional)', 'number', null, false, { min: 1, max: 150 }],
  ],
  mobile: [
    ['where', 'Where are you?', 'location', null, true],
    ['battery', 'Battery left (%)', 'number', null, true, { min: 0, max: 100 }],
    ['model', 'Vehicle model', 'text', null, true],
    ['plug', 'Connector', 'select', plugs],
  ],
  technician: [
    ['fault', 'Fault type', 'select', choose(faults, 'Choose one'), true],
    ['model', 'Vehicle model', 'text', null, true],
    ['problem', 'Describe the problem', 'textarea', null, true],
  ],
  partner: [],
}

const connectTypes = [['station', 'A charging slot'], ['mobile', 'Emergency mobile charging'], ['technician', 'An EV technician'], ['partner', 'To join as a partner']]

const fieldsFor = (service, v) => (service === 'connect'
  ? [['type', 'What do you need?', 'select', connectTypes], ...asks[v.type in asks ? v.type : 'station']]
  : asks[service])

const blank = { name: '', phone: '', area: '', date: '', time: '', notes: '' }
const phone = { pattern: '(\\+92|0)3[0-9]{2}( |-)?[0-9]{7}', title: 'A Pakistani mobile number, like 0300 1234567' }

const today = () => {
  const d = new Date()
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function buildText(id, service, v) {
  const fields = fieldsFor(service, v)
  const lines = [`VoltSun request ${id}`, `Service: ${byId[service].name}`, `Name: ${v.name}`, `Phone: ${v.phone}`, `Area: ${v.area}`]
  if (v.date && !fields.some((f) => f[0] === 'date')) lines.push(`Preferred date: ${v.date}`)
  if (v.time) lines.push(`Preferred time: ${v.time}`)
  for (const [k, label, type, opts] of fields) {
    const val = v[k] ?? (type === 'select' ? opts[0][0] : '')
    if (val === '') continue
    const shown = type === 'select' ? opts.find((o) => o[0] === val)?.[1] ?? val : val
    lines.push(`${label.replace(' (optional)', '').replace('?', '')}: ${shown}`)
  }
  const e = estimate(service, v)
  if (e) lines.push(`Estimate: ${e.price}`)
  if (v.notes) lines.push(`Notes: ${v.notes}`)
  return lines.join('\n')
}

function Field({ f: [k, label, type, opts, req, props = {}], value, onChange }) {
  const [where, setWhere] = useState('')
  const locate = () => {
    if (!navigator.geolocation) return setWhere('This browser cannot share a location. Type the address instead.')
    setWhere('Finding you…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onChange(`https://maps.google.com/?q=${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`)
        setWhere('Location added. It stays in this request and is only shared if you send it.')
      },
      () => setWhere('Could not get your location. Type the address or a nearby landmark instead.'),
      { timeout: 10000 },
    )
  }
  const set = (e) => onChange(e.target.value)
  return (
    <label className={type === 'textarea' || type === 'location' ? 'full' : ''}>
      <span>{label}</span>
      {type === 'select' && <select value={value ?? opts[0][0]} onChange={set} required={req}>{opts.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>}
      {type === 'textarea' && <textarea rows="3" value={value ?? ''} onChange={set} required={req} minLength="10" />}
      {type === 'location' && (
        <>
          <span className="locate">
            <input value={value ?? ''} onChange={set} required={req} placeholder="Address or nearby landmark" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>Use my location</button>
          </span>
          <small aria-live="polite">{where}</small>
        </>
      )}
      {!['select', 'textarea', 'location'].includes(type) && (
        <input type={type} value={value ?? ''} onChange={set} required={req} {...(type === 'date' ? { min: today() } : {})} {...props} />
      )}
    </label>
  )
}

const notes = {
  station: (
    <div className="policy">
      <h3>Booking policy (draft)</h3>
      <ul>
        <li>Your slot is a request until the station confirms it.</li>
        <li>Cancel any time before your slot, at no cost.</li>
        <li>If you arrive more than 15 minutes late, the station may give the bay to another driver.</li>
      </ul>
    </div>
  ),
  mobile: <div className="policy"><h3>Stay safe while you wait</h3><p>If you are on a busy road, move somewhere safe if you can and turn on your hazard lights. Help depends on a partner being free near you.</p></div>,
  technician: <div className="warn"><strong>High voltage can kill.</strong> Do not open the battery pack or touch the orange cables yourself.</div>,
}

export default function Book() {
  const [params] = useSearchParams()
  const [old] = useState(() => load().find((r) => r.id === params.get('edit')))
  const asked = old?.service ?? params.get('service')
  const [service, setService] = useState(byId[asked] ? asked : 'install')
  const [v, setV] = useState(() => old?.v ?? { ...Object.fromEntries(params), ...blank })
  const [id] = useState(() => old?.id ?? newId())
  const [saved, setSaved] = useState(true)
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [copied, setCopied] = useState('')
  const setK = (k) => (val) => setV({ ...v, [k]: val })
  const set = (k) => (e) => setK(k)(e.target.value)

  const fields = fieldsFor(service, v)
  const kind = service === 'connect' ? (v.type in asks ? v.type : 'station') : ''
  const ownDate = fields.some((f) => f[0] === 'date')

  const pick = (next) => {
    setService(next)
    setV(Object.fromEntries(Object.keys(blank).map((k) => [k, v[k] ?? ''])))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const text = buildText(id, service, v)
    const asked = [...fields.map((x) => x[0]), 'date', 'time', 'notes']
    const row = {
      id, kind: 'booking', service,
      label: service === 'connect' ? `EV Connect: ${connectTypes.find((t) => t[0] === kind)?.[1]}` : byId[service].name,
      name: v.name.trim(), phone: cleanPhone(v.phone), area: v.area.trim(), message: text,
      details: Object.fromEntries(asked.filter((k) => v[k]).map((k) => [k, v[k]])),
    }
    const sent = await send(row)
    setRes(sent)
    setSaved(keep(row, sent.ok, { v, status: 'Pending', shared: false }))
    setBusy(false)
    setDone(text)
    setCopied('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const quote = estimate(service, v)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(done)
      setCopied('Copied')
    } catch {
      setCopied('Could not copy. Select the text above instead.')
    }
  }

  if (done) {
    return (
      <section className="band">
        <div className="wrap narrow">
          <h1>{res?.ok ? 'Your request has been sent' : 'Your request is ready to send'}</h1>
          <p className="lede">
            Booking ID <strong>{id}</strong>, status <strong>Pending</strong>.{' '}
            {res?.ok
              ? <>It has been sent to the VoltSun team, who will reply on {cleanPhone(v.phone)}. VoltSun is a student project and is not trading yet, so the team can answer questions but cannot carry out paid work.</>
              : res?.offline
                ? <>VoltSun has no live booking desk yet, so nothing has been sent. Share this with a team member on WhatsApp, or copy it.</>
                : <>We could not send it: {res?.error} You can try again from My requests, or share it on WhatsApp.</>}
            {' '}
            {saved ? <>You can check or cancel it under <Link to="/requests">My requests</Link>.</> : 'Your browser did not let us keep a copy, so note your booking ID.'}
          </p>
          <pre className="ticket">{done}</pre>
          <div className="actions">
            <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(done)}`} target="_blank" rel="noreferrer" onClick={() => put({ id, shared: true })}>Share on WhatsApp</a>
            <button className="btn btn-ghost" onClick={copy}>Copy text</button>
            <button className="btn btn-ghost" onClick={() => setDone('')}>Change details</button>
            <Link className="btn btn-ghost" to={`/book?after=${id}`}>Book another</Link>
          </div>
          <p aria-live="polite">{copied}</p>
        </div>
      </section>
    )
  }

  return (
    <section className="band">
      <div className="wrap">
        <h1>{old ? `Change request ${id}` : 'Book a service'}</h1>
        <form className="book" onSubmit={submit}>
          <div>
            <fieldset className="opts opts-book">
              <legend>Which service?</legend>
              {services.map((s) => (
                <label key={s.id} className={service === s.id ? 'on' : ''}>
                  <input type="radio" name="service" checked={service === s.id} onChange={() => pick(s.id)} />
                  <span>{s.name}</span><small>{s.from}</small>
                </label>
              ))}
            </fieldset>

            <div className="fields">
              {fields.map((f) => <Field key={service + f[0]} f={f} value={v[f[0]]} onChange={setK(f[0])} />)}
            </div>

            {kind === 'partner'
              ? (
                <div className="result">
                  <p>Stations, mobile chargers and technicians join through their own form, with business details and documents.</p>
                  <Link className="btn" to="/connect/partners">Open the partner form</Link>
                </div>
              )
              : (
                <div className="fields">
                  <label><span>Your name</span><input required minLength="2" autoComplete="name" value={v.name} onChange={set('name')} /></label>
                  <label><span>Mobile number</span><input required type="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone} onChange={set('phone')} {...phone} /></label>
                  <label className="full"><span>Area and city</span><input required autoComplete="address-level2" value={v.area} onChange={set('area')} /></label>
                  {!ownDate && (
                    <>
                      <label><span>Preferred date (optional)</span><input type="date" min={today()} value={v.date} onChange={set('date')} /></label>
                      <label><span>Preferred time</span><select value={v.time} onChange={set('time')}>{['', 'Morning', 'Afternoon', 'Evening'].map((t) => <option key={t} value={t}>{t || 'Any time'}</option>)}</select></label>
                    </>
                  )}
                  <label className="full"><span>Anything else? (optional)</span><textarea rows="3" value={v.notes} onChange={set('notes')} /></label>
                </div>
              )}
          </div>
          {kind !== 'partner' && (
            <aside className="result">
              <div aria-live="polite">
                <p>{byId[service].name}</p>
                {quote ? <><p className="big">{quote.price}</p><p>{quote.note}</p></> : <p>We will talk through the details with you, so there is no price here.</p>}
              </div>
              {notes[kind]}
              <button className="btn" disabled={busy}>{busy ? 'Sending…' : online ? 'Send my request' : 'Prepare my request'}</button>
              <p className="src">{online ? 'You get a booking ID to check or cancel your request later.' : 'You get a booking ID and a summary to share. Nothing is sent until you share it.'}</p>
            </aside>
          )}
        </form>
      </div>
    </section>
  )
}
