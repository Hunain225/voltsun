import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { byId, estimate, services, solarSystems } from '../data.js'
import { load, newId, put } from '../requests.js'

// Extra questions for each service: [key, label, type, options, required]
const extras = {
  install: [
    ['size', 'System you have in mind', 'select', [['', 'Not sure yet'], ...solarSystems.map((s) => [s.id, `${s.label}, ${s.type.toLowerCase()}`]), ['wind', 'Small wind turbine']]],
    ['units', 'Monthly units on your bill (optional)', 'number'],
  ],
  care: [
    ['panels', 'Number of panels', 'number', null, true],
    ['plan', 'How often', 'select', [['visit', 'One visit'], ['monthly', 'Monthly plan'], ['quarterly', 'Quarterly plan']]],
    ['birds', 'Bird-proof mesh', 'select', [['', 'No'], ['1', 'Yes']]],
  ],
  charge: [
    ['type', 'What do you need?', 'select', [['bay', 'Reserve a charging bay'], ['host', 'Host a station at my site']]],
    ['bike', 'E-bike model (optional)', 'text'],
  ],
  connect: [
    ['type', 'What do you need?', 'select', [['station', 'A charging slot'], ['mobile', 'Emergency mobile charging'], ['technician', 'An EV technician'], ['partner', 'To join as a partner']]],
    ['model', 'Vehicle model (optional)', 'text'],
    ['plug', 'Connector', 'select', [['', 'Not sure'], ['CCS2', 'CCS2'], ['Type 2', 'Type 2'], ['GB/T', 'GB/T']]],
    ['kwh', 'Energy needed in kWh (optional)', 'number'],
  ],
}

const blank = { name: '', phone: '', area: '', date: '', time: '', notes: '' }

const today = () => {
  const d = new Date()
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function buildText(id, service, v) {
  const lines = [`VoltSun request ${id}`, `Service: ${byId[service].name}`, `Name: ${v.name}`, `Phone: ${v.phone}`, `Area: ${v.area}`]
  if (v.date) lines.push(`Preferred date: ${v.date}`)
  if (v.time) lines.push(`Preferred time: ${v.time}`)
  for (const [k, label, type, opts] of extras[service]) {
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

export default function Book() {
  const [params] = useSearchParams()
  const [old] = useState(() => load().find((r) => r.id === params.get('edit')))
  const asked = old?.service ?? params.get('service')
  const [service, setService] = useState(byId[asked] ? asked : 'install')
  const [v, setV] = useState(() => old?.v ?? { ...Object.fromEntries(params), ...blank })
  const [id] = useState(() => old?.id ?? newId())
  const [saved, setSaved] = useState(true)
  const [done, setDone] = useState('')
  const [copied, setCopied] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })

  const pick = (next) => {
    setService(next)
    setV(Object.fromEntries(Object.keys(blank).map((k) => [k, v[k] ?? ''])))
  }

  const submit = (e) => {
    e.preventDefault()
    const text = buildText(id, service, v)
    const made = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    setSaved(put({ id, service, v, text, made, shared: false }))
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
          <h1>Your request is ready to send</h1>
          <p className="lede">
            VoltSun has no live booking desk yet, so nothing has been sent. Share this
            with a team member on WhatsApp, or copy it.{' '}
            {saved ? <>It is saved under <Link to="/requests">My requests</Link>.</> : 'Your browser did not let us save it, so copy it now.'}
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
            {extras[service].map(([k, label, type, opts, req]) => (
              <label key={service + k}>
                <span>{label}</span>
                {type === 'select' ? (
                  <select value={v[k] ?? opts[0][0]} onChange={set(k)}>
                    {opts.map(([a, b]) => <option key={a} value={a}>{b}</option>)}
                  </select>
                ) : (
                  <input type={type} min={type === 'number' ? 1 : undefined} required={req} value={v[k] ?? ''} onChange={set(k)} />
                )}
              </label>
            ))}
          </div>

          <div className="fields">
            <label><span>Your name</span><input required autoComplete="name" value={v.name} onChange={set('name')} /></label>
            <label><span>Phone</span><input required type="tel" autoComplete="tel" minLength="10" maxLength="17" placeholder="03XX XXXXXXX" value={v.phone} onChange={set('phone')} /></label>
            <label className="full"><span>Area and city</span><input required value={v.area} onChange={set('area')} /></label>
            <label><span>Preferred date (optional)</span><input type="date" min={today()} value={v.date} onChange={set('date')} /></label>
            <label><span>Preferred time</span><select value={v.time} onChange={set('time')}>{['', 'Morning', 'Afternoon', 'Evening'].map((t) => <option key={t} value={t}>{t || 'Any time'}</option>)}</select></label>
            <label className="full"><span>Anything else? (optional)</span><textarea rows="3" value={v.notes} onChange={set('notes')} /></label>
          </div>
          </div>
          <aside className="result">
            <div aria-live="polite">
              <p>{byId[service].name}</p>
              {quote ? <><p className="big">{quote.price}</p><p>{quote.note}</p></> : <p>We will talk through the details with you, so there is no price here.</p>}
            </div>
            <button className="btn">Prepare my request</button>
            <p className="src">You will see a summary to share. Nothing is sent until you share it.</p>
          </aside>
        </form>
      </div>
    </section>
  )
}
