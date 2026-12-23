import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, PageHead } from '../components/Bits.jsx'
import Icon from '../components/Icons.jsx'
import { connectors, partnerFees, rs } from '../data.js'
import { cleanPhone, online, send, upload } from '../db.js'
import { keep, newId } from '../requests.js'

// Questions for each kind of partner. type: text, number, checks, neeca
const kinds = {
  station: {
    name: 'Station owner',
    line: 'You run an EV charging station',
    icon: 'pin',
    biz: 'Business name',
    person: 'Contact person',
    email: true,
    ask: [
      { k: 'site', label: 'Station address', type: 'text', req: true, full: true },
      { k: 'plugs', label: 'Connectors', type: 'checks', opts: connectors },
      { k: 'kw', label: 'Charger power (kW)', type: 'number', req: true },
      { k: 'rate', label: 'Rate per kWh (Rs)', type: 'number', req: true },
      { k: 'hours', label: 'Opening hours', type: 'text', req: true, hint: 'For example: every day, 8 am to 11 pm' },
      { k: 'chargers', label: 'Number of chargers', type: 'number', req: true },
      { k: 'neeca', label: 'NEECA registration', type: 'neeca' },
    ],
    photos: 'Photos of the station and chargers',
    docs: 'Proof of business, such as registration, a utility bill or a lease',
    need: ['Proof of business (registration, a utility bill or a lease)', 'Photos of the station and its chargers', 'Your NEECA registration, once you have it'],
    must: 'The rates and opening hours I have given are correct, and I will update them when they change.',
  },
  tech: {
    name: 'EV technician',
    line: 'You repair electric vehicles',
    icon: 'user',
    biz: 'Workshop or trading name (your own name is fine)',
    person: 'Your full name',
    ask: [
      { k: 'skills', label: 'Skills', type: 'checks', opts: ['Battery and BMS', 'Charger and charging port', 'Motor and controller', 'Diagnostics'] },
      { k: 'years', label: 'Years of EV experience', type: 'number', req: true },
      { k: 'training', label: 'EV training or certificates', type: 'text', req: true, hint: 'Course name and year, or "none yet"' },
      { k: 'tools', label: 'Tools you have', type: 'text', req: true, hint: 'For example: insulated tools, diagnostic scanner, multimeter' },
      { k: 'availability', label: 'When you are available', type: 'text', req: true, hint: 'For example: Monday to Saturday, 9 am to 7 pm' },
      { k: 'visit', label: 'Visit charge (Rs)', type: 'number', req: true },
    ],
    docs: 'A training certificate, or photos of past EV work',
    need: ['A training certificate, or photos of EV work you have done'],
    must: 'I will do high-voltage work only when I am trained for it, with the right insulated tools.',
  },
  mobile: {
    name: 'Mobile charging provider',
    line: 'You take a charger to the car',
    icon: 'car',
    biz: 'Business name',
    person: 'Contact person',
    ask: [
      { k: 'cover', label: 'Areas you cover', type: 'text', req: true, full: true },
      { k: 'capacity', label: 'Equipment capacity', type: 'text', req: true, hint: 'For example: 30 kWh portable unit, 7 kW output' },
      { k: 'units', label: 'Charging vans or units', type: 'number', req: true },
      { k: 'plugs', label: 'Connectors you support', type: 'checks', opts: connectors },
      { k: 'fee', label: 'Service charge (Rs, optional)', type: 'number', req: false },
    ],
    photos: 'Photos of the charging equipment and its rating plate',
    docs: 'Proof of business',
    need: ['Proof of business', 'Photos of the charging equipment and its rating plate'],
  },
}

const PinPicker = lazy(() => import('../components/LiveMap.jsx').then((m) => ({ default: m.PinPicker })))

const TERMS = 'December 2026 draft'
// Partner terms, shown before the form. [heading, text]
const terms = [
  ['Who can apply', 'Charging station owners, mobile charging providers, and EV technicians or workshops working in Pakistan.'],
  ['True information', 'Your details and documents must be true and up to date. False information means the application is turned down or the listing is removed.'],
  ['Listed and verified', 'A listed partner is shown on the website with the details they gave. A verified partner has also had documents and a site visit checked. Drivers see which one you are.'],
  ['What drivers see', 'Your business name, area, connectors, power, rate, hours and map pin. Your phone number, email, contact person and documents stay private with the EV Connect team.'],
  ['Fees', `Joining is free during the pilot. Proposed fees for later: ${rs(partnerFees.onboarding)} once, ${rs(partnerFees.monthly)} a month for the dashboard, and ${partnerFees.commission}% of bookings made through EV Connect. Fees are agreed in writing before you pay anything.`],
  ['Honest prices', 'Show your real rate and charges. Drivers see the price before they confirm, and there are no hidden fees.'],
  ['Safety', 'Use certified equipment and follow the maker’s and electrical safety rules. Only trained people do high-voltage work.'],
  ['Keep your listing right', 'Update your status, hours and rates when they change. Drivers can report wrong details, and a wrong listing may be paused until it is fixed.'],
  ['Bookings', 'Answer requests quickly and say so at once if you cannot serve one. Repeated no-shows can end the partnership.'],
  ['Driver details', 'Use a driver’s details only for their booking. Never share or sell them.'],
  ['Who is responsible', 'You are responsible for the charging, repair or service you provide. EV Connect connects drivers with partners; it does not do the work itself.'],
  ['Leaving', 'You can leave at any time with a message. We may remove a partner who breaks these terms.'],
  ['Changes', 'If these terms change, partners are told before the change takes effect.'],
]

const why = [
  ['user', 'New customers', 'EV drivers looking for a charge or a repair find you on the map and in the list.'],
  ['calendar', 'Bookings in one place', 'Requests come to you with the driver’s car, connector and time, so there is less back and forth.'],
  ['check', 'Free pilot', 'No fee while the pilot runs. Fees come later and only after you agree to them in writing.'],
]

const levels = [
  ['Pending', 'We have your application and are reviewing it.'],
  ['Listed', 'You are shown on the website, marked “Listed, not yet verified”. Drivers can book you.'],
  ['Verified', 'Your documents and a site visit have been checked. Your listing gets the Verified mark.'],
  ['Rejected', 'We could not list you this time. We tell you why and what would change it.'],
]
const nextSteps = ['We review your application.', 'We call you, or visit your station or workshop.', 'You are listed on the website.', 'We check your documents and visit, then mark you verified.']

const phone = { pattern: '(\\+92|0)3[0-9]{2}( |-)?[0-9]{7}', title: 'A Pakistani mobile number, like 0300 1234567' }
const MAX_FILES = 5

function FileField({ label, hint, max, onPick }) {
  const [err, setErr] = useState('')
  const pick = (e) => {
    const list = [...e.target.files]
    const big = list.find((x) => x.size > 5 * 1024 * 1024)
    const msg = list.length > max ? `Please choose up to ${max} files.` : big ? `${big.name} is larger than 5 MB.` : ''
    setErr(msg)
    onPick(msg ? [] : list)
  }
  return (
    <label className="full">
      <span>{label}</span>
      <input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={pick} />
      <small>{hint}</small>
      {err && <span className="form-error" role="alert">{err}</span>}
    </label>
  )
}

function Form({ k, onDone, agreed }) {
  const K = kinds[k]
  const [v, setV] = useState({})
  const [photos, setPhotos] = useState([])
  const [docs, setDocs] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value })
  const tick = (key, opt) => {
    const now = new Set(v[key] ?? [])
    now.has(opt) ? now.delete(opt) : now.add(opt)
    setV({ ...v, [key]: [...now] })
  }
  const neecaText = () => (v.neecaState === 'number' ? v.neecaNo?.trim() : v.neecaState)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const files = [...photos, ...docs]
    if (files.length > MAX_FILES) return setErr(`Please attach up to ${MAX_FILES} files in all.`)
    setBusy(true)
    setErr('')
    const id = newId()
    const lines = [`EV Connect partner application ${id}`, `Type: ${K.name}`, `Business: ${v.biz}`, `Contact person: ${v.person}`, `Mobile: ${v.phone}`]
    if (v.email) lines.push(`Email: ${v.email}`)
    lines.push(`City and area: ${v.city}`)
    const details = { biz: v.biz, person: v.person, phone: v.phone, email: v.email, city: v.city, lat: v.lat, lng: v.lng, partner: k, terms: TERMS }
    for (const q of K.ask) {
      if (q.type === 'neeca') {
        const n = neecaText()
        if (n) { details.neeca = n; lines.push(`NEECA registration: ${n === 'applied' ? 'Applied, waiting' : n === 'none' ? 'Not yet' : n}`) }
        continue
      }
      const val = v[q.k]
      if (val == null || val === '' || (Array.isArray(val) && !val.length)) continue
      details[q.k] = val
      lines.push(`${q.label.replace(/ \(.*\)/, '')}: ${Array.isArray(val) ? val.join(', ') : val}`)
    }
    if (v.lat) lines.push(`Map pin: ${v.lat}, ${v.lng}`)
    if (K.must) lines.push(`Confirmed: ${K.must}`)
    lines.push(`Partner terms: Agreed (${TERMS})`)
    lines.push(`Documents and photos: ${files.length ? files.map((x) => x.name).join(', ') : 'None attached yet'}`)
    const text = lines.join('\n')
    let paths = []
    if (online && files.length) {
      try { paths = await upload(id, files) } catch (x) { setBusy(false); return setErr(x.message) }
    }
    const row = { id, kind: 'partner', service: 'connect', label: `Partner application: ${K.name}`, name: v.person?.trim(), phone: cleanPhone(v.phone), area: v.city, message: text, files: paths, details }
    const sent = await send(row)
    if (!sent.ok && !sent.offline) { setBusy(false); return setErr(sent.error) }
    const saved = keep(row, sent.ok, { status: 'Pending' })
    setBusy(false)
    onDone({ id, k, text, saved, sent: sent.ok, files: files.length })
  }

  const field = (q) => {
    if (q.type === 'checks') {
      return (
        <fieldset key={q.k} className="checks full">
          <legend>{q.label}</legend>
          <div className="check-row">
            {q.opts.map((o) => <label key={o}><input type="checkbox" checked={(v[q.k] ?? []).includes(o)} onChange={() => tick(q.k, o)} />{o}</label>)}
          </div>
        </fieldset>
      )
    }
    if (q.type === 'neeca') {
      return [
        <label key="neeca"><span>{q.label}</span>
          <select required value={v.neecaState ?? ''} onChange={set('neecaState')}>
            <option value="">Choose one</option>
            <option value="number">I have a registration number</option>
            <option value="applied">Applied, waiting</option>
            <option value="none">Not yet</option>
          </select>
        </label>,
        v.neecaState === 'number' && <label key="neecaNo"><span>Registration number</span><input required value={v.neecaNo ?? ''} onChange={set('neecaNo')} /></label>,
      ]
    }
    return (
      <label key={q.k} className={q.full ? 'full' : ''}>
        <span>{q.label}</span>
        <input type={q.type} min={q.type === 'number' ? 0 : undefined} required={q.req} value={v[q.k] ?? ''} onChange={set(q.k)} />
        {q.hint && <small>{q.hint}</small>}
      </label>
    )
  }

  const where = online ? 'Only the EV Connect team can open them, and they are used only to verify you.' : 'Files stay on your device for now: only their names go into the application.'
  return (
    <form onSubmit={submit}>
      <fieldset className="plain-set" disabled={!agreed}>
        {!agreed && <p className="notice">Please read and agree to the partner terms above to fill in this form.</p>}
        <h3 className="form-h">About you</h3>
        <div className="fields">
          <label><span>{K.biz}</span><input required value={v.biz ?? ''} onChange={set('biz')} /></label>
          <label><span>{K.person}</span><input required minLength="2" autoComplete="name" value={v.person ?? ''} onChange={set('person')} /></label>
          <label><span>Mobile number</span><input required type="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone ?? ''} onChange={set('phone')} {...phone} /></label>
          <label><span>{K.email ? 'Email' : 'Email (optional)'}</span><input type="email" required={!!K.email} autoComplete="email" value={v.email ?? ''} onChange={set('email')} /></label>
          <label className="full"><span>City and area</span><input required value={v.city ?? ''} onChange={set('city')} /></label>
        </div>
        <h3 className="form-h">{k === 'station' ? 'Your station' : k === 'tech' ? 'Your work' : 'Your service'}</h3>
        <div className="fields">{K.ask.map(field)}</div>
        {k === 'station' && (
          <fieldset className="pin-field">
            <legend>Map pin</legend>
            <p>Drivers see this pin on the Connect map once you are listed, with directions to your door.</p>
            <Suspense fallback={<div className="lm lm-wait">Loading the map…</div>}>
              <PinPicker value={v.lat ? { lat: v.lat, lng: v.lng } : null} onChange={(p) => setV((o) => ({ ...o, lat: p?.lat, lng: p?.lng }))} />
            </Suspense>
          </fieldset>
        )}
        <h3 className="form-h">{K.photos ? 'Photos and documents' : 'Proof of your work'}</h3>
        <div className="fields">
          {K.photos && <FileField label={`${K.photos} (optional)`} hint={`Up to 3 photos, 5 MB each. ${where}`} max={3} onPick={setPhotos} />}
          <FileField label={`${K.docs} (optional)`} hint={`PDF or photos, up to 3 files of 5 MB each. ${where}`} max={3} onPick={setDocs} />
        </div>
        <p className="src">Missing a document? Send the form anyway. We will tell you what we still need.</p>
        {K.must && (
          <label className="must">
            <input type="checkbox" required />
            <span>{K.must}</span>
          </label>
        )}
        {err && <p className="form-error" role="alert">{err}</p>}
        <button className="btn" disabled={busy || !agreed}>{busy ? 'Sending…' : 'Submit application'}</button>
      </fieldset>
    </form>
  )
}

function Done({ done, onAgain }) {
  const K = kinds[done.k]
  return (
    <div aria-live="polite">
      <h2>Application {done.id} received</h2>
      <p className="lede">
        Your application is under review. The EV Connect team will contact you.{' '}
        {done.sent ? 'It has reached the team.' : 'For now it is not sent anywhere: share it with the team on WhatsApp.'}
        {done.saved && <> Follow its status under <Link to="/requests">My requests</Link>.</>}
      </p>
      <ol className="stages">
        {['Pending', 'Listed', 'Verified'].map((s, i) => <li key={s} className={i === 0 ? 'past' : ''}>{s}</li>)}
      </ol>
      <p><strong>Listed</strong> means you are shown on the website. <strong>Verified</strong> means your documents and a visit have been checked.</p>
      {done.files === 0 && (
        <div className="need-docs">
          <b>We still need these before we can verify you:</b>
          <ul>{K.need.map((n) => <li key={n}>{n}</li>)}</ul>
          Send them on WhatsApp with your application ID, or have them ready for the visit.
        </div>
      )}
      <h3>What happens next</h3>
      <ol className="next-steps">{nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
      <pre className="ticket">{done.text}</pre>
      <div className="actions">
        <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(done.text)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
        <button type="button" className="btn btn-ghost" onClick={onAgain}>Start another</button>
      </div>
    </div>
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
        lead="Charging stations, EV technicians and mobile charging providers can list their service and take requests from EV drivers."
        photo="ev-green"
        alt="An electric car charging at a green public charger"
      />

      <section className="band">
        <div className="wrap">
          <h2>Why join</h2>
          <ul className="why-cards">
            {why.map(([icon, h, t]) => <li key={h}><Icon name={icon} size={22} /><h3>{h}</h3><p>{t}</p></li>)}
          </ul>
          <div className="pilot-box"><p><b>We are running a pilot now.</b> Joining is free. Fees will apply later, and only after they are agreed with you in writing.</p></div>
          <p className="after">This page is for EV businesses. Installers, cleaning crews, suppliers and anyone else can apply on <Link to="/partners">Work with VoltSun</Link>.</p>
          <div className="split after">
            <div>
              <h3>Who can join</h3>
              <ul className="plain">
                {Object.values(kinds).map((x) => <li key={x.name}><b>{x.name}</b>: {x.line.replace(/^You/, 'you')}.</li>)}
              </ul>
              <h3>What happens after you apply</h3>
              <ol className="next-steps">{nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            <div>
              <h3>Your application status</h3>
              <dl className="level-list">{levels.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            </div>
          </div>
        </div>
      </section>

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
              ? <Done done={done} onAgain={() => setDone(null)} />
              : (
                <>
                  <p className="step-tag">Step 2 of 2</p>
                  <h2>Apply as a partner</h2>
                  <fieldset className="opts kind-cards opts-3">
                    <legend>What kind of partner are you?</legend>
                    {Object.entries(kinds).map(([id, x]) => (
                      <label key={id} className={k === id ? 'on' : ''}>
                        <input type="radio" name="partner-kind" checked={k === id} onChange={() => setK(id)} />
                        <Icon name={x.icon} size={20} />
                        <span><strong>{x.name}</strong><small>{x.line}</small></span>
                      </label>
                    ))}
                  </fieldset>
                  <Form key={k} k={k} onDone={(d) => { setDone(d); requestAnimationFrame(() => document.getElementById('apply')?.scrollIntoView()) }} agreed={agreed} />
                </>
              )}
          </div>
          <aside className="result">
            <h3>Free during the pilot</h3>
            <p>No fee to apply or to be listed while the pilot runs. Proposed fees for later:</p>
            <dl className="fees">
              <div><dt>{rs(partnerFees.onboarding)}</dt><dd>once</dd></div>
              <div><dt>{rs(partnerFees.monthly)}</dt><dd>a month for the dashboard and tools</dd></div>
              <div><dt>{partnerFees.commission}%</dt><dd>of bookings made through EV Connect</dd></div>
            </dl>
            <p className="src">Fees from the EV Connect plan. They will be tested with partners and agreed in writing first.</p>
            <h3>Your documents</h3>
            <p>Documents and photos are used only to verify you. Only the EV Connect team can open them, and drivers never see them.</p>
            <h3>Listed or verified</h3>
            <ul className="plain">
              <li><b>Listed</b>: shown on the website with the details you gave.</li>
              <li><b>Verified</b>: documents and a visit checked by the EV Connect team.</li>
            </ul>
          </aside>
        </div>
      </section>

      <Next to="/connect" label="Find a charging station">Back to EV Connect</Next>
    </>
  )
}
