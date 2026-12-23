import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, PageHead } from '../components/Bits.jsx'
import { connectors, partnerFees, rs } from '../data.js'
import { cleanPhone, online, send, upload } from '../db.js'
import { keep, newId } from '../requests.js'

// Questions for each kind of partner: [key, label, type, required or options]
const kinds = {
  station: {
    name: 'Charging station owner',
    ask: [['site', 'Station address', 'text', true], ['plugs', 'Connectors', 'checks', connectors], ['kw', 'Charger power (kW)', 'number', true], ['rate', 'Rate per kWh (Rs)', 'number', true], ['hours', 'Opening hours', 'text', true], ['neeca', 'NEECA registration number (if you have one)', 'text', false]],
    docs: 'Ownership or lease papers, NEECA registration and charger certificates',
  },
  mobile: {
    name: 'Mobile charging provider',
    ask: [['units', 'Charging vans or units', 'number', true], ['plugs', 'Connectors you can serve', 'checks', connectors], ['cover', 'Areas you cover', 'text', true], ['fee', 'Your service charge (Rs, optional)', 'number', false]],
    docs: 'Business registration and equipment certificates',
  },
  tech: {
    name: 'Technician or workshop',
    ask: [['skills', 'Skills', 'checks', ['Diagnostics', 'Battery and BMS', 'Motor and controller', 'Charging systems']], ['years', 'Years of EV experience', 'number', true], ['training', 'Training or certificates', 'text', true], ['cover', 'Service area', 'text', true], ['visit', 'Visit charge (Rs, optional)', 'number', false]],
    docs: 'Training certificates and photos of past EV work',
  },
}

const PinPicker = lazy(() => import('../components/LiveMap.jsx').then((m) => ({ default: m.PinPicker })))

const TERMS = 'December 2026 draft'
// Partner terms, shown before the form. [heading, text]
const terms = [
  ['Who can apply', 'Charging station owners, mobile charging providers, and EV technicians or workshops working in Pakistan.'],
  ['True information', 'Your details and documents must be true and up to date. False information means the application is turned down or the listing is removed.'],
  ['Checks before you are listed', 'The EV Connect team checks documents, training and safety before approving. We may ask for more papers, and we may say no.'],
  ['What drivers see', 'Your business name, area, connectors, power, rate, hours and map pin. Your phone number, contact person and documents stay private with the EV Connect team.'],
  ['Fees', `Proposed: ${rs(partnerFees.onboarding)} once after approval, ${rs(partnerFees.monthly)} a month for the dashboard, and ${partnerFees.commission}% of bookings made through EV Connect. Nothing is charged for applying, and fees are agreed in writing before you pay anything.`],
  ['Honest prices', 'Show your real rate and charges. Drivers see the price before they confirm, and there are no hidden fees.'],
  ['Safety', 'Use certified equipment and follow the maker’s and electrical safety rules. Only qualified people do high-voltage work.'],
  ['Keep your listing right', 'Update your status, hours and rates when they change. Drivers can report wrong details, and a wrong listing may be paused until it is fixed.'],
  ['Bookings', 'Answer requests quickly and say so at once if you cannot serve one. Repeated no-shows can end the partnership.'],
  ['Driver details', 'Use a driver’s details only for their booking. Never share or sell them.'],
  ['Who is responsible', 'You are responsible for the charging, repair or service you provide. EV Connect connects drivers with partners; it does not do the work itself.'],
  ['Leaving', 'You can leave at any time with a message. We may remove a partner who breaks these terms.'],
  ['Changes', 'If these terms change, partners are told before the change takes effect.'],
]

const phone = { pattern: '(\\+92|0)3[0-9]{2}( |-)?[0-9]{7}', title: 'A Pakistani mobile number, like 0300 1234567' }
const stages = ['Submitted', 'Under review', 'Approved']

function Form({ k, onDone, agreed }) {
  const K = kinds[k]
  const [v, setV] = useState({})
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value })
  const tick = (key, opt) => {
    const now = new Set(v[key] ?? [])
    now.has(opt) ? now.delete(opt) : now.add(opt)
    setV({ ...v, [key]: [...now] })
  }

  const pickFiles = (e) => {
    const list = [...e.target.files]
    const big = list.find((x) => x.size > 5 * 1024 * 1024)
    setErr(list.length > 5 ? 'Please choose up to 5 files.' : big ? `${big.name} is larger than 5 MB.` : '')
    setFiles(list.length > 5 || big ? [] : list)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    const id = newId()
    const lines = [`EV Connect partner application ${id}`, `Type: ${K.name}`, `Business: ${v.biz}`, `Contact person: ${v.person}`, `Mobile: ${v.phone}`, `City and area: ${v.city}`]
    for (const [key, label] of K.ask) {
      const val = Array.isArray(v[key]) ? v[key].join(', ') : v[key]
      if (val) lines.push(`${label.replace(/ \(.*\)/, '')}: ${val}`)
    }
    if (v.lat) lines.push(`Map pin: ${v.lat}, ${v.lng}`)
    lines.push(`Partner terms: Agreed (${TERMS})`)
    lines.push(`Documents: ${files.length ? files.map((x) => x.name).join(', ') : 'None attached yet'}`)
    const text = lines.join('\n')
    let paths = []
    if (online && files.length) {
      try { paths = await upload(id, files) } catch (x) { setBusy(false); return setErr(x.message) }
    }
    const row = { id, kind: 'partner', service: 'connect', label: `Partner application: ${K.name}`, name: v.person?.trim(), phone: cleanPhone(v.phone), area: v.city, message: text, files: paths, details: { ...v, partner: k, terms: TERMS } }
    const sent = await send(row)
    if (!sent.ok && !sent.offline) { setBusy(false); return setErr(sent.error) }
    const saved = keep(row, sent.ok, { status: 'Waiting for review' })
    setBusy(false)
    onDone({ id, text, saved, sent: sent.ok })
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="plain-set" disabled={!agreed}>
      {!agreed && <p className="notice">Please read and agree to the partner terms above to fill in this form.</p>}
      <div className="fields">
        <label><span>Business name</span><input required value={v.biz ?? ''} onChange={set('biz')} /></label>
        <label><span>Contact person</span><input required minLength="2" autoComplete="name" value={v.person ?? ''} onChange={set('person')} /></label>
        <label><span>Mobile number</span><input required type="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone ?? ''} onChange={set('phone')} {...phone} /></label>
        <label><span>City and area</span><input required value={v.city ?? ''} onChange={set('city')} /></label>
      </div>
      <div className="fields">
        {K.ask.map(([key, label, type, x]) => (type === 'checks'
          ? (
            <fieldset key={key} className="checks full">
              <legend>{label}</legend>
              <div className="check-row">
                {x.map((o) => <label key={o}><input type="checkbox" checked={(v[key] ?? []).includes(o)} onChange={() => tick(key, o)} />{o}</label>)}
              </div>
            </fieldset>
          )
          : <label key={key}><span>{label}</span><input type={type} min={type === 'number' ? 0 : undefined} required={x} value={v[key] ?? ''} onChange={set(key)} /></label>))}
      </div>
      {k === 'station' && (
        <fieldset className="pin-field">
          <legend>Where is the station? (optional)</legend>
          <p>Drivers see this pin on the Connect map after approval, with directions to your door.</p>
          <Suspense fallback={<div className="lm lm-wait">Loading the map…</div>}>
            <PinPicker value={v.lat ? { lat: v.lat, lng: v.lng } : null} onChange={(p) => setV((o) => ({ ...o, lat: p?.lat, lng: p?.lng }))} />
          </Suspense>
        </fieldset>
      )}
      <div className="fields">
        <label className="full">
          <span>Documents (optional)</span>
          <input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={pickFiles} />
          <small>{K.docs}. PDF or photos, up to 5 files of 5 MB each. {online ? 'Only the EV Connect team can open them.' : 'Files stay on your device for now: only their names go into the application.'}</small>
        </label>
      </div>
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn" disabled={busy || !agreed}>{busy ? 'Sending…' : 'Submit application'}</button>
      </fieldset>
    </form>
  )
}

export default function Partners() {
  const [k, setK] = useState('station')
  const [done, setDone] = useState(null)
  const [agreed, setAgreed] = useState(false)

  return (
    <>
      <PageHead
        id="connect"
        title="Join EV Connect as a partner"
        lead="Charging stations, mobile charging providers and EV technicians can list their service and take requests from drivers."
        photo="ev-green"
        alt="An electric car charging at a green public charger"
      />

      <section className="band band-mist" id="terms">
        <div className="wrap narrow">
          <p className="step-tag">Step 1 of 2</p>
          <h2>Partner terms and conditions</h2>
          <p className="intro">Please read these before you apply. {TERMS[0].toUpperCase() + TERMS.slice(1)}.</p>
          <ol className="terms">
            {terms.map(([h, t]) => <li key={h}><b>{h}.</b> {t}</li>)}
          </ol>
          <label className="agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>I have read the partner terms and I agree to them.</span>
          </label>
          {agreed && <p className="agree-next"><a href="#apply">Continue to the application form</a></p>}
          <p className="src">A draft for a student project, not legal advice. The final terms will be checked before launch.</p>
        </div>
      </section>

      <section className="band" id="apply">
        <div className="wrap book">
          <div>
            {done
              ? (
                <div aria-live="polite">
                  <h2>Application {done.id} received</h2>
                  <ol className="stages">
                    {stages.map((s, i) => <li key={s} className={i === 0 ? 'past' : ''}>{s}</li>)}
                  </ol>
                  <p>
                    Approval status: <strong>waiting for review</strong>. We check documents and training
                    before a listing goes public.{' '}
                    {done.sent ? 'The application has reached the EV Connect team.' : 'For now the application is not sent anywhere.'}
                    {done.saved && <> You can follow it under <Link to="/requests">My requests</Link>.</>}
                  </p>
                  <pre className="ticket">{done.text}</pre>
                  <div className="actions">
                    <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(done.text)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
                    <button type="button" className="btn btn-ghost" onClick={() => setDone(null)}>Start another</button>
                  </div>
                </div>
              )
              : (
                <>
                  <p className="step-tag">Step 2 of 2</p>
                  <h2>Choose your partner type</h2>
                  <div className="tabs" role="group" aria-label="Partner type">
                    {Object.entries(kinds).map(([id, x]) => (
                      <button key={id} type="button" aria-pressed={k === id} onClick={() => setK(id)}>{x.name}</button>
                    ))}
                  </div>
                  <Form key={k} k={k} onDone={setDone} agreed={agreed} />
                </>
              )}
          </div>
          <aside className="result">
            <h3>Proposed fees</h3>
            <dl className="fees">
              <div><dt>{rs(partnerFees.onboarding)}</dt><dd>onboarding, paid once after approval</dd></div>
              <div><dt>{rs(partnerFees.monthly)}</dt><dd>a month for the dashboard and tools</dd></div>
              <div><dt>{partnerFees.commission}%</dt><dd>of bookings made through EV Connect</dd></div>
            </dl>
            <p className="src">Fees from the EV Connect plan. They will be tested with partners and may change before launch.</p>
            <h3>How approval works</h3>
            <ul className="plain">
              <li>We check your documents and, for technicians, your training.</li>
              <li>Station details such as rate and NEECA registration are verified before they are shown.</li>
              <li>You can update rates, hours and availability from the dashboard.</li>
            </ul>
          </aside>
        </div>
      </section>

      <Next to="/connect" label="Find a charging station">Back to EV Connect</Next>
    </>
  )
}
