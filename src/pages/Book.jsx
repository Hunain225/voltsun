import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { byId, care, chargeSites, connectors, estimate, evModels, rs, sampleStations, services, slots, solarSystems } from '../data.js'
import { cleanPhone, online, send, upload } from '../db.js'
import { keep, load, newId, put } from '../requests.js'
import { Steps, SubNav } from '../components/Bits.jsx'
import Icon from '../components/Icons.jsx'
import { usePartners } from '../partners.js'

const plugs = [['', 'Not sure'], ...connectors.map((c) => [c, c])]
const faults = ['Battery or BMS warning', 'Will not charge', 'Motor or controller fault', 'Warning light or error code', 'Other']
const choose = (list, first) => [['', first], ...list.map((x) => [x, x])]
// Model boxes suggest known e-bike and EV makers as you type (the datalist is in ServiceBook)
const models = { list: 'ev-models', autoComplete: 'off', placeholder: 'Start typing, for example Evee' }

// Questions for each form: [key, label, type, options, required, extra input props]
const asks = {
  install: [
    ['size', 'System you have in mind', 'select', [['', 'Not sure yet'], ...solarSystems.map((s) => [s.id, `${s.label}, ${s.type.toLowerCase()}`]), ['wind', 'Small wind turbine']]],
    ['units', 'Monthly units on your bill (optional)', 'number', null, false, { min: 1 }],
    ['roof', 'Roof type', 'select', [['', 'Not sure'], ['flat', 'Flat concrete roof'], ['sloped', 'Sloped or sheet roof'], ['ground', 'Open ground']]],
  ],
  care: [
    ['panels', 'Number of panels', 'number', null, true, { min: 1, max: 500 }],
    ['plan', 'How often', 'select', [['visit', 'One visit'], ['monthly', 'Monthly plan'], ['quarterly', 'Quarterly plan']]],
    ['birds', 'Bird-proofing (keeps pigeons from nesting under panels)', 'select', [['', 'No, cleaning only'], ['1', `Yes, add it (from Rs ${care.birdproof.toLocaleString('en-US')}, once)`]]],
  ],
  bay: [
    ['spot', 'Station', 'select', chargeSites.map((c) => [c.id, `${c.name}, ${c.city === 'Highway' ? 'on the highway' : c.city}${c.status === 'Pilot' ? ' (pilot)' : ' (planned)'}`])],
    ['hours', 'How long', 'select', [['1', '1 hour, Rs 150'], ['2', '2 hours, Rs 300'], ['3', '3 hours, Rs 450'], ['4', '4 hours, Rs 600']]],
    ['bike', 'E-bike model (optional)', 'text', null, false, models],
  ],
  host: [
    ['site', 'Kind of site', 'select', [['shop', 'Shop'], ['market', 'Market or plaza'], ['fuel', 'Fuel station'], ['other', 'Other']]],
    ['space', 'Space for solar panels', 'select', [['', 'Not sure'], ['roof', 'A roof we can use'], ['ground', 'Open ground'], ['none', 'No space']]],
  ],
  station: [
    ['station', 'Station', 'select', [['', 'Any station near me'], ...sampleStations.filter((s) => s.status !== 'Offline').map((s) => [s.id, `Sample station ${s.id}, ${s.area}`])]],
    ['model', 'Vehicle model', 'text', null, true, models],
    ['plug', 'Connector', 'select', plugs],
    ['date', 'Date', 'date', null, true],
    ['slot', 'Time slot', 'select', choose(slots, 'Choose a slot'), true],
    ['kwh', 'Energy needed in kWh (optional)', 'number', null, false, { min: 1, max: 150 }],
  ],
  mobile: [
    ['where', 'Where are you?', 'location', null, true],
    ['when', 'When do you need it?', 'select', [['', 'Choose one'], ['now', 'Now, as soon as possible'], ['today', 'Later today'], ['later', 'Another day (pick the date below)']], true],
    ['battery', 'Battery left (%)', 'number', null, true, { min: 0, max: 100 }],
    ['model', 'Vehicle model', 'text', null, true, models],
    ['plug', 'Connector', 'select', plugs],
  ],
  technician: [
    ['fault', 'Fault type', 'select', choose(faults, 'Choose one'), true],
    ['model', 'Vehicle model', 'text', null, true, models],
    ['where', 'Where is the car?', 'location', null, true],
    ['drive', 'Can the car be driven?', 'select', [['', 'Choose one'], ['yes', 'Yes, it drives'], ['no', 'No, it cannot move'], ['unsure', 'Not sure']], true],
    ['plug', 'Connector', 'select', plugs],
    ['problem', 'Describe the problem', 'textarea', null, true],
  ],
  partner: [],
}

// Services where the customer first picks what they need: [id, title, line, icon]
const kinds = {
  charge: [
    ['bay', 'Charge my e-bike', 'Reserve a bay at the solar station', 'bike'],
    ['host', 'Host a station', 'Offer space at your shop or site', 'home'],
  ],
  connect: [
    ['station', 'A charging slot', 'Book a bay at a partner station', 'pin'],
    ['mobile', 'Mobile charging', 'A charger comes to you', 'car'],
    ['technician', 'An EV technician', 'For faults and warning lights', 'help'],
    ['partner', 'Join as a partner', 'Stations, chargers and technicians', 'user'],
  ],
}

const kindOf = (service, v) => {
  const list = kinds[service]
  if (!list) return ''
  return list.some(([k]) => k === v.type) ? v.type : list[0][0]
}

// What each service's page says
const pages = {
  install: {
    title: 'Ask for a site survey',
    lede: 'Tell us about your home and your electricity bill. The Install team will call you to plan a visit to your roof.',
    tab: 'Site survey',
    form: 'Your home and system',
    send: 'Request my survey',
    steps: [
      ['We call you', 'A member of the Install team asks about your roof, your bill and what you want to run.'],
      ['We survey the site', 'We check the roof, shade and wiring, and the wind if you asked about a turbine.'],
      ['You get a written quote', 'Nothing is fitted until you have the price in writing.'],
    ],
  },
  care: {
    title: 'Book a panel cleaning',
    lede: 'Tell us how many panels you have and how often you want them cleaned. The price updates as you choose.',
    tab: 'Cleaning visit',
    form: 'Your panels',
    send: 'Book my cleaning',
    steps: [
      ['We confirm the visit', 'The Care team calls to fix a date and check how to reach the roof.'],
      ['We clean and check', 'Your panels are cleaned and given a basic safety check.'],
      ['You get a photo report', 'Before and after photos, and anything that needs attention.'],
    ],
  },
  charge: {
    title: 'Charge your e-bike',
    lede: 'Reserve a bay at a solar charging station, or offer your shop as a site for a new one. Charging is Rs 150 an hour and you bring your own charger.',
    tab: 'Booking',
    send: 'Send my request',
    steps: [
      ['We confirm', 'The Charge team replies on your mobile to confirm your slot or to talk about your site.'],
      ['You plug in your charger', 'Bring your own charger and connector. The bay gives you a socket that runs on sunlight and a battery.'],
      ['You pay by the hour', 'The trial price is Rs 150 an hour.'],
    ],
  },
  connect: {
    title: 'Get help with your EV',
    lede: 'Book a charging slot, call a mobile charger to you, or describe a fault for an EV technician.',
    tab: 'Booking',
    send: 'Send my request',
    steps: [
      ['We find a partner', 'EV Connect matches your request with a station, charger or technician near you.'],
      ['You see the price first', 'The partner\u2019s charge is shown before you confirm anything.'],
      ['Help arrives', 'You charge at the station, or the partner comes to you.'],
    ],
  },
}

const heroPhoto = { install: 'install-lift', care: 'care-array', charge: 'charge-carport', connect: 'ev-post' }

const blank = { name: '', phone: '', area: '', date: '', time: '', notes: '' }
const phone = { pattern: '(\\+92|0)3[0-9]{2}( |-)?[0-9]{7}', title: 'A Pakistani mobile number, like 0300 1234567' }

const today = () => {
  const d = new Date()
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function buildText(id, service, v, own, quote) {
  const kind = kindOf(service, v)
  const fields = own ?? asks[kind || service]
  const lines = [`VoltSun request ${id}`, `Service: ${byId[service].name}`]
  if (kind) lines.push(`Request: ${kinds[service].find((k) => k[0] === kind)[1]}`)
  lines.push(`Name: ${v.name}`, `Phone: ${v.phone}`, `Area: ${v.area}`)
  if (v.date && !fields.some((f) => f[0] === 'date')) lines.push(`Preferred date: ${v.date}`)
  if (v.time) lines.push(`Preferred time: ${v.time}`)
  for (const [k, label, type, opts] of fields) {
    const val = v[k] ?? (type === 'select' ? opts[0][0] : '')
    if (val === '') continue
    const shown = type === 'select' ? opts.find((o) => o[0] === val)?.[1] ?? val : val
    lines.push(`${label.replace(' (optional)', '').replace('?', '')}: ${shown}`)
  }
  const e = quote ?? estimate(service, { ...v, type: kind })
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
      {type === 'select' && <select value={value ?? opts[0][0]} onChange={set} required={req} data-k={k}>{opts.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>}
      {type === 'textarea' && <textarea rows="3" value={value ?? ''} onChange={set} required={req} minLength="10" data-k={k} />}
      {type === 'location' && (
        <>
          <span className="locate">
            <input value={value ?? ''} onChange={set} required={req} placeholder="Address or nearby landmark" data-k={k} />
            <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>Use my location</button>
          </span>
          <small aria-live="polite">{where}</small>
        </>
      )}
      {!['select', 'textarea', 'location'].includes(type) && (
        <input type={type} value={value ?? ''} onChange={set} required={req} data-k={k} {...(type === 'date' ? { min: today() } : {})} {...props} />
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
  mobile: <div className="policy"><h3>Stay safe while you wait</h3><p>If you are on a busy road, move somewhere safe if you can and turn on your hazard lights. Help depends on a partner being free near you. After a crash or if anyone is hurt, call <a href="tel:1122">Rescue 1122</a> first.</p></div>,
  technician: (
    <div className="warn">
      <strong>High voltage can kill.</strong> Do not open the battery pack or touch the orange cables yourself.
      <p className="rescue">Smoke, fire, a burning smell or a crash? Move away from the car and call <a href="tel:1122"><b>Rescue 1122</b></a> first.</p>
    </div>
  ),
  host: <div className="policy"><h3>Hosting a station</h3><p>The Charge team will visit your site to check space, sunlight and safety before anything is agreed.</p></div>,
}

function BookHero({ s, title, lede }) {
  const ph = heroPhoto[s.id]
  return (
    <>
      <section className="hero-photo book-hero">
        <img src={`/photos/${ph}.webp`} srcSet={`/photos/${ph}-s.webp 640w, /photos/${ph}.webp 1280w`} sizes="100vw" alt="" fetchPriority="high" />
        <div className="wrap hero-copy">
          <p className="eyebrow">{s.name}</p>
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
          <p className="led-by">Your request goes straight to the {s.short} team, led by <strong>{s.lead}</strong>.</p>
        </div>
      </section>
      <SubNav id={s.id} />
    </>
  )
}

// A question for one service's team. It is saved as a message for that service only.
function Ask({ s }) {
  const [v, setV] = useState({ name: '', phone: '', msg: '' })
  const [ready, setReady] = useState('')
  const [sent, setSent] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const text = `Question for ${s.name}\nFrom: ${v.name}${v.phone ? `\nMobile: ${v.phone}` : ''}\n\n${v.msg}`
    setReady(text)
    if (!online) return
    setBusy(true)
    const row = { id: newId(), kind: 'contact', service: s.id, label: `Question: ${s.short}`, name: v.name.trim(), phone: v.phone ? cleanPhone(v.phone) : null, message: text, details: { topic: s.name } }
    const out = await send(row)
    if (out.ok) keep(row, true, { status: 'Received' })
    setSent({ ...out, id: row.id })
    setBusy(false)
  }

  return (
    <form className="book" onSubmit={submit}>
      <div>
        <h2 className="form-h">Ask the {s.short} team</h2>
        <p className="form-sub">Not ready to book? Ask anything about {s.name.toLowerCase()} and the team will reply on your mobile.</p>
        <div className="fields">
          <label><span>Your name</span><input required minLength="2" autoComplete="name" value={v.name} onChange={set('name')} /></label>
          <label><span>{online ? 'Mobile number, for our reply' : 'Mobile number (optional)'}</span><input required={online} type="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone} onChange={set('phone')} {...phone} /></label>
          <label className="full"><span>Your question</span><textarea required minLength="10" rows="5" value={v.msg} onChange={set('msg')} /></label>
        </div>
        {online && sent && (
          <p className={sent.ok ? 'notice after' : 'form-error after'} role="status">
            {sent.ok ? <>Thank you. Your question <strong>{sent.id}</strong> has reached the {s.short} team. The reply comes to your mobile and also appears in <Link to="/requests">My requests</Link>.</> : sent.error}
          </p>
        )}
        {ready && !sent?.ok && !busy && (
          <div className="after" aria-live="polite">
            <pre className="ticket">{ready}</pre>
            <div className="actions"><a className="btn" href={`https://wa.me/?text=${encodeURIComponent(ready)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a></div>
          </div>
        )}
      </div>
      <aside className="result">
        <p className="side-h"><Icon name="chat" size={18} /> Who reads this</p>
        <p>Only the {s.short} team, led by {s.lead}. Questions about other services go to their own teams.</p>
        <button className="btn" disabled={busy}>{busy ? 'Sending…' : online ? 'Send my question' : 'Prepare my question'}</button>
        <p className="src">{online ? 'You get an ID so you can find the reply later.' : 'Nothing is sent until you share it.'}</p>
      </aside>
    </form>
  )
}

export function ServiceBook({ service }) {
  const s = byId[service]
  const page = pages[service]
  const [params] = useSearchParams()
  const [old] = useState(() => load().find((r) => r.id === params.get('edit')))
  const [mode, setMode] = useState(params.get('ask') ? 'ask' : 'book')
  const [v, setV] = useState(() => old?.v ?? { ...Object.fromEntries(params), ...blank })
  const [id] = useState(() => old?.id ?? newId())
  const [saved, setSaved] = useState(true)
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [copied, setCopied] = useState('')
  const [photos, setPhotos] = useState([])
  const [photoErr, setPhotoErr] = useState('')
  const setK = (k) => (val) => setV({ ...v, [k]: val })
  const pickPhotos = (e) => {
    const list = [...e.target.files]
    const big = list.find((x) => x.size > 5 * 1024 * 1024)
    setPhotoErr(list.length > 3 ? 'Please choose up to 3 photos.' : big ? `${big.name} is larger than 5 MB.` : '')
    setPhotos(list.length > 3 || big ? [] : list)
  }
  const set = (k) => (e) => setK(k)(e.target.value)
  // Stations approved by the EV Connect team can be booked by name
  const realStations = usePartners(service === 'connect').filter((p) => p.type === 'station')

  // A request made on another service's page opens there
  if (old && old.service !== service && byId[old.service]) return <Navigate replace to={`${byId[old.service].path}/book?edit=${old.id}`} />

  const kind = kindOf(service, v)
  const fields = asks[kind || service].map((f) => (f[0] === 'station' && realStations.length
    ? [f[0], f[1], f[2], [f[3][0], ...realStations.map((p) => [p.id, `${p.name}${p.area ? `, ${p.area}` : ''} (verified)`]), ...f[3].slice(1)], ...f.slice(4)]
    : f))
  const ownDate = fields.some((f) => f[0] === 'date')
  const kindLabel = kind && kinds[service].find((k) => k[0] === kind)[1]

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    // Fault photos go up first, into a folder named after this request
    let files = []
    if (kind === 'technician' && photos.length && online) {
      try { files = await upload(id, photos) } catch (x) { setBusy(false); return setPhotoErr(x.message) }
    }
    const photoLine = kind === 'technician' ? `\nPhotos: ${photos.length ? `${photos.length} attached` : 'None yet. The customer may send them on WhatsApp.'}` : ''
    const text = buildText(id, service, v, fields, quote) + photoLine
    const row = {
      id, kind: 'booking', service,
      label: kind ? `${s.short}: ${kindLabel}` : s.name,
      name: v.name.trim(), phone: cleanPhone(v.phone), area: v.area.trim(), message: text,
      ...(files.length ? { files } : {}),
      details: {
        ...(kind ? { type: kind } : {}),
        ...Object.fromEntries(fields.map(([k, , t, o]) => [k, v[k] ?? (t === 'select' ? o[0][0] : '')]).filter(([, x]) => x !== '')),
        ...Object.fromEntries(['date', 'time', 'notes'].filter((k) => v[k]).map((k) => [k, v[k]])),
      },
    }
    const sent = await send(row)
    setRes(sent)
    setSaved(keep(row, sent.ok, { v: { ...v, type: kind || v.type }, status: 'Pending', shared: false }))
    setBusy(false)
    setDone(text)
    setCopied('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const realSt = kind === 'station' && realStations.find((p) => p.id === v.station)
  const kwh = Number(v.kwh)
  const quote = realSt
    ? realSt.rate && kwh > 0
      ? { price: rs(kwh * realSt.rate), note: `${kwh} kWh at ${rs(realSt.rate)} per kWh, the rate ${realSt.name} gave us. The final bill depends on the station's meter.` }
      : { price: realSt.rate ? `${rs(realSt.rate)} per kWh` : 'Rate shown when the station confirms', note: realSt.rate ? 'Add the energy you need to see an estimate.' : 'The station tells you its rate before you confirm.' }
    : estimate(service, { ...v, type: kind })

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
      <>
        <SubNav id={service} />
        <section className="band">
          <div className="wrap narrow">
            <p className="eyebrow">{s.name}</p>
            <h1>{res?.ok ? 'Your request has been sent' : 'Your request is ready to send'}</h1>
            <p className="lede">
              Booking ID <strong>{id}</strong>, status <strong>Pending</strong>.{' '}
              {res?.ok
                ? <>{service === 'connect' ? <>Request received. The EV Connect team will contact you on {cleanPhone(v.phone)} within 24 hours.</> : <>It has gone to the {s.short} team, who will reply on {cleanPhone(v.phone)}.</>} VoltSun is a student project and is not trading yet, so the team can answer questions but cannot carry out paid work.</>
                : res?.offline
                  ? <>VoltSun has no live booking desk yet, so nothing has been sent. Share this with the {s.short} team on WhatsApp, or copy it.</>
                  : <>We could not send it: {res?.error} You can try again from My requests, or share it on WhatsApp.</>}
              {' '}
              {saved ? <>You can check or cancel it under <Link to="/requests">My requests</Link>.</> : 'Your browser did not let us keep a copy, so note your booking ID.'}
            </p>
            <pre className="ticket">{done}</pre>
            <div className="actions">
              <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(done)}`} target="_blank" rel="noreferrer" onClick={() => put({ id, shared: true })}>Share on WhatsApp</a>
              <button className="btn btn-ghost" onClick={copy}>Copy text</button>
              <button className="btn btn-ghost" onClick={() => setDone('')}>Change details</button>
              <Link className="btn btn-ghost" to={`${s.path}/book?after=${id}`}>Book again</Link>
            </div>
            <p aria-live="polite">{copied}</p>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <BookHero s={s} title={old ? `Change request ${id}` : page.title} lede={page.lede} />
      <section className="band book-band">
        <div className="wrap">
          {!old && (
            <div className="seg book-modes" role="group" aria-label="What would you like to do?">
              <button type="button" aria-pressed={mode === 'book'} onClick={() => setMode('book')}><Icon name="calendar" size={16} /> {page.tab}</button>
              <button type="button" aria-pressed={mode === 'ask'} onClick={() => setMode('ask')}><Icon name="chat" size={16} /> Ask a question</button>
            </div>
          )}

          {mode === 'ask' && !old ? <Ask s={s} /> : (
            <form className="book" onSubmit={submit}>
              <datalist id="ev-models">{evModels.map((m) => <option key={m} value={m} />)}</datalist>
              <div>
                {kinds[service] && (
                  <fieldset className="opts kind-cards">
                    <legend>What do you need?</legend>
                    {kinds[service].map(([k, title, line, icon]) => (
                      <label key={k} className={kind === k ? 'on' : ''}>
                        <input type="radio" name="type" checked={kind === k} onChange={() => setV({ ...v, type: k })} />
                        <Icon name={icon} size={20} />
                        <span><strong>{title}</strong><small>{line}</small></span>
                      </label>
                    ))}
                  </fieldset>
                )}

                {fields.length > 0 && (
                  <>
                    <h2 className="form-h">{kindLabel || page.form}</h2>
                    <div className="fields">
                      {fields.map((f) => <Field key={kind + f[0]} f={f} value={v[f[0]]} onChange={setK(f[0])} />)}
                      {kind === 'technician' && (
                        <label className="full">
                          <span>Photos of the fault or warning light (optional)</span>
                          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={pickPhotos} />
                          <small>Up to 3 photos of 5 MB each. {online ? 'Only the EV Connect team can open them.' : 'Photos stay on your device for now.'} You can also send them on WhatsApp after you send this request.</small>
                          {photoErr && <span className="form-error" role="alert">{photoErr}</span>}
                        </label>
                      )}
                    </div>
                  </>
                )}

                {kind === 'partner'
                  ? (
                    <div className="result">
                      <p>Stations, mobile chargers and technicians join through their own form, with business details and documents.</p>
                      <Link className="btn" to="/connect/partners">Open the partner form</Link>
                    </div>
                  )
                  : (
                    <>
                      <h2 className="form-h">How we reach you</h2>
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
                    </>
                  )}
              </div>
              {kind !== 'partner' && (
                <aside className="result">
                  <div aria-live="polite">
                    <p className="side-h"><Icon name={service} size={18} /> {kindLabel || s.short}</p>
                    {quote ? <><p className="big">{quote.price}</p><p>{quote.note}</p></> : <p>We will talk through the details with you, so there is no price here.</p>}
                  </div>
                  {notes[kind]}
                  {service === 'connect' && <p className="privacy-line">Your phone number and location go only to the partner who handles this request.</p>}
                  <button className="btn" disabled={busy}>{busy ? 'Sending…' : online ? page.send : 'Prepare my request'}</button>
                  <p className="src">{online ? 'You get a booking ID to check or cancel your request later.' : 'You get a booking ID and a summary to share. Nothing is sent until you share it.'}</p>
                </aside>
              )}
            </form>
          )}
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>What happens next</h2>
          <Steps items={page.steps} />
        </div>
      </section>
    </>
  )
}

// /book: pick a service. Old links like /book?service=care open that service's own page.
export default function Book() {
  const [params] = useSearchParams()
  const edit = params.get('edit')
  const target = edit ? load().find((r) => r.id === edit)?.service : params.get('service')
  if (byId[target]) {
    const rest = new URLSearchParams(params)
    rest.delete('service')
    const q = rest.toString()
    return <Navigate replace to={`${byId[target].path}/book${q ? `?${q}` : ''}`} />
  }
  return (
    <>
      <section className="hero-photo book-hero">
        <img src="/photos/care-array.webp" srcSet="/photos/care-array-s.webp 640w, /photos/care-array.webp 1280w" sizes="100vw" alt="" fetchPriority="high" />
        <div className="wrap hero-copy">
          <p className="eyebrow">Book a service</p>
          <h1>Which service do you need?</h1>
          <p className="lede">Each service has its own form, and your request goes straight to the team that runs it.</p>
        </div>
      </section>
      <section className="svc-cards book-pick" aria-label="Choose a service">
        <div className="wrap">
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <Link to={`${s.path}/book`}>
                  <span className="svc-icon"><Icon name={s.id} size={24} /></span>
                  <strong>{pages[s.id].title}</strong>
                  <span>{s.name}. {s.line}</span>
                  <em>Team lead: {s.lead}</em>
                  <span className="svc-go">Open the form <Icon name="arrow" size={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="wrap"><p className="book-note">Already booked? <Link to="/requests">Check or cancel your requests</Link>.</p></div>
    </>
  )
}
