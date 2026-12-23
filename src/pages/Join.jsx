import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import { byId, services } from '../data.js'
import { cleanPhone, online, send, upload } from '../db.js'
import { keep, newId } from '../requests.js'

// Work with VoltSun: one page for every service. Customers go to booking, people who
// provide a service or work as a third party apply here. EV Connect providers have their
// own, longer form at /connect/partners.

// What someone can offer to each service's team
const offers = {
  install: ['Solar installer or electrician', 'Wind turbine installer', 'Installation team or contractor'],
  care: ['Panel cleaning crew', 'Bird-proofing fitter'],
  charge: ['Host a station at my shop or site', 'Electrician for the stations'],
}
// Ways to work with us as a third party: [id, title, line]
const thirdParty = [
  ['agent', 'Refer customers', 'You bring customers to VoltSun. Any referral fee is agreed in writing first.'],
  ['supplier', 'Supply equipment', 'Panels, inverters, batteries, turbines, chargers or tools.'],
  ['business', 'Business or community deal', 'A company, housing society, school or market that wants a group deal.'],
  ['other', 'Something else', 'Tell us your idea and which service it is for.'],
]

const TERMS = 'December 2026 draft'
const terms = [
  ['Who can apply', 'Anyone in Pakistan who wants to provide a service with VoltSun, supply us, refer customers or work with us in another way.'],
  ['True information', 'Your details and documents must be true. False information means the application is turned down.'],
  ['Checks', 'The team for that service reviews every application and may ask for documents, a call or a visit before saying yes.'],
  ['Money', 'Applying is free. Any payment, fee or commission is agreed in writing before any work starts.'],
  ['Safety', 'Electrical, roof and high-voltage work is done only by trained people with the right safety equipment.'],
  ['Customer details', 'Use a customer’s details only for the work you were given. Never share or sell them.'],
  ['Your details', 'Your phone number, email and documents stay with the VoltSun team and are used only for your application.'],
  ['Who is responsible', 'You are responsible for the work or goods you provide.'],
  ['Leaving and changes', 'Either side can end the arrangement with a message. If these terms change, partners are told first.'],
]

const nextSteps = ['The team for that service reviews your application.', 'We call you to talk it through.', 'We meet you, or visit your site or workshop if needed.', 'We agree the work, and any payment, in writing.']
const phone = { pattern: '(\\+92|0)3[0-9]{2}( |-)?[0-9]{7}', title: 'A Pakistani mobile number, like 0300 1234567' }

function Form({ agreed, onDone }) {
  const [role, setRole] = useState('provide')
  const [v, setV] = useState({ service: 'install', type: 'agent', services: [] })
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const tick = (id) => {
    const now = new Set(v.services)
    now.has(id) ? now.delete(id) : now.add(id)
    setV({ ...v, services: [...now] })
  }
  const pick = (e) => {
    const list = [...e.target.files]
    const big = list.find((x) => x.size > 5 * 1024 * 1024)
    setErr(list.length > 3 ? 'Please choose up to 3 files.' : big ? `${big.name} is larger than 5 MB.` : '')
    setFiles(list.length > 3 || big ? [] : list)
  }
  const ev = role === 'provide' && v.service === 'connect'
  const offer = v.offer ?? offers[v.service]?.[0]
  const tp = thirdParty.find((x) => x[0] === v.type)

  const submit = async (e) => {
    e.preventDefault()
    if (busy || ev) return
    if (role === 'third' && !v.services.length) return setErr('Please tick at least one service.')
    setBusy(true)
    setErr('')
    const id = newId()
    // A request for one service goes to that team; anything wider goes to every member
    const service = role === 'provide' ? v.service : v.services.length === 1 && v.services[0] !== 'any' ? v.services[0] : null
    const what = role === 'provide' ? offer : tp[1]
    const lines = [`VoltSun partner application ${id}`, `Wants to: ${role === 'provide' ? 'Provide a service' : 'Work with us as a third party'}`, `Type: ${what}`]
    lines.push(`Business or name: ${v.biz}`, `Contact person: ${v.person}`, `Mobile: ${v.phone}`)
    if (v.email) lines.push(`Email: ${v.email}`)
    lines.push(`City and area: ${v.city}`)
    const details = { partner: role === 'provide' ? 'provider' : v.type, biz: v.biz, person: v.person, phone: v.phone, email: v.email, city: v.city, terms: TERMS }
    if (role === 'provide') {
      Object.assign(details, { service: v.service, offer, years: v.years, team: v.team, cover: v.cover, availability: v.availability })
      lines.push(`Service: ${byId[v.service].name}`, `Years of experience: ${v.years}`, `Team size: ${v.team}`, `Areas covered: ${v.cover}`)
      if (v.availability) lines.push(`Available: ${v.availability}`)
    } else {
      const names = v.services.map((s) => (s === 'any' ? 'Any service' : byId[s].name))
      Object.assign(details, { services: v.services, idea: v.idea })
      lines.push(`Services: ${names.join(', ')}`)
    }
    lines.push('Confirmed: The information I have given is true.', `Partner terms: Agreed (${TERMS})`)
    lines.push(`Documents: ${files.length ? files.map((x) => x.name).join(', ') : 'None attached yet'}`)
    if (role === 'third' && v.idea) lines.push('', v.idea)
    const text = lines.join('\n')
    let paths = []
    if (online && files.length) {
      try { paths = await upload(id, files) } catch (x) { setBusy(false); return setErr(x.message) }
    }
    const row = { id, kind: 'partner', service, label: `Partner application: ${what}`.slice(0, 120), name: v.person?.trim(), phone: cleanPhone(v.phone), area: v.city, message: text, files: paths, details }
    const sent = await send(row)
    if (!sent.ok && !sent.offline) { setBusy(false); return setErr(sent.error) }
    const saved = keep(row, sent.ok, { status: 'Pending' })
    setBusy(false)
    onDone({ id, text, saved, sent: sent.ok, team: service ? byId[service].short : 'VoltSun' })
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="plain-set" disabled={!agreed}>
        {!agreed && <p className="notice">Please read and agree to the terms above to fill in this form.</p>}
        <fieldset className="opts kind-cards">
          <legend>How do you want to work with us?</legend>
          {[['provide', 'Provide a service', 'Install, clean, host a station, or work on EVs', 'user'], ['third', 'Third party', 'Refer customers, supply equipment, or a group deal', 'chat']].map(([id, h, line, icon]) => (
            <label key={id} className={role === id ? 'on' : ''}>
              <input type="radio" name="role" checked={role === id} onChange={() => { setRole(id); setErr('') }} />
              <Icon name={icon} size={20} />
              <span><strong>{h}</strong><small>{line}</small></span>
            </label>
          ))}
        </fieldset>

        {role === 'provide'
          ? (
            <>
              <h3 className="form-h">Your service</h3>
              <div className="fields">
                <label><span>Which service?</span>
                  <select value={v.service} onChange={(e) => setV({ ...v, service: e.target.value, offer: undefined })}>
                    {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                {!ev && (
                  <label><span>What do you offer?</span>
                    <select value={offer} onChange={set('offer')}>{offers[v.service].map((o) => <option key={o}>{o}</option>)}</select>
                  </label>
                )}
              </div>
              {ev
                ? (
                  <div className="result after">
                    <p>Charging stations, EV technicians and mobile charging providers apply through the EV Connect form, which asks for connectors, rates and documents.</p>
                    <Link className="btn" to="/connect/partners">Open the EV Connect partner form</Link>
                  </div>
                )
                : (
                  <div className="fields">
                    <label><span>Years of experience</span><input type="number" min="0" required value={v.years ?? ''} onChange={set('years')} /></label>
                    <label><span>People in your team</span><input type="number" min="1" required value={v.team ?? ''} onChange={set('team')} /></label>
                    <label><span>Areas you cover</span><input required value={v.cover ?? ''} onChange={set('cover')} /></label>
                    <label><span>When you are available (optional)</span><input value={v.availability ?? ''} onChange={set('availability')} placeholder="Monday to Saturday, 9 am to 6 pm" /></label>
                  </div>
                )}
            </>
          )
          : (
            <>
              <h3 className="form-h">Your idea</h3>
              <fieldset className="opts tp-cards">
                <legend className="vh">Kind of third party</legend>
                {thirdParty.map(([id, h, line]) => (
                  <label key={id} className={v.type === id ? 'on' : ''}>
                    <input type="radio" name="tp" checked={v.type === id} onChange={() => setV({ ...v, type: id })} />
                    <strong>{h}</strong><small>{line}</small>
                  </label>
                ))}
              </fieldset>
              <fieldset className="checks full">
                <legend>Which services is it for?</legend>
                <div className="check-row">
                  {services.map((s) => <label key={s.id}><input type="checkbox" checked={v.services.includes(s.id)} onChange={() => tick(s.id)} />{s.short}</label>)}
                  <label><input type="checkbox" checked={v.services.includes('any')} onChange={() => tick('any')} />Any or not sure</label>
                </div>
              </fieldset>
              <div className="fields">
                <label className="full"><span>Tell us what you have in mind</span><textarea rows="4" required minLength="10" maxLength="1500" value={v.idea ?? ''} onChange={set('idea')} /></label>
              </div>
            </>
          )}

        {!ev && (
          <>
            <h3 className="form-h">About you</h3>
            <div className="fields">
              <label><span>Business name, or your name</span><input required value={v.biz ?? ''} onChange={set('biz')} /></label>
              <label><span>Contact person</span><input required minLength="2" autoComplete="name" value={v.person ?? ''} onChange={set('person')} /></label>
              <label><span>Mobile number</span><input required type="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone ?? ''} onChange={set('phone')} {...phone} /></label>
              <label><span>Email (optional)</span><input type="email" autoComplete="email" value={v.email ?? ''} onChange={set('email')} /></label>
              <label className="full"><span>City and area</span><input required value={v.city ?? ''} onChange={set('city')} /></label>
              <label className="full">
                <span>Documents or photos (optional)</span>
                <input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={pick} />
                <small>A certificate, business registration, product list or photos of your work. Up to 3 files of 5 MB each. {online ? 'Only the VoltSun team can open them.' : 'Files stay on your device for now: only their names go into the application.'}</small>
              </label>
            </div>
            <label className="must">
              <input type="checkbox" required />
              <span>The information I have given is true.</span>
            </label>
            {err && <p className="form-error" role="alert">{err}</p>}
            <button className="btn" disabled={busy || !agreed}>{busy ? 'Sending…' : 'Send my application'}</button>
          </>
        )}
      </fieldset>
    </form>
  )
}

export default function Join() {
  const [agreed, setAgreed] = useState(false)
  const [done, setDone] = useState(null)
  const finish = (d) => { setDone(d); requestAnimationFrame(() => document.getElementById('apply')?.scrollIntoView()) }

  return (
    <>
      <section className="hero-photo book-hero">
        <img src="/photos/install-lift.webp" srcSet="/photos/install-lift-s.webp 640w, /photos/install-lift.webp 1280w" sizes="100vw" alt="" fetchPriority="high" />
        <div className="wrap hero-copy">
          <p className="eyebrow">Join as a partner</p>
          <h1>Work with VoltSun</h1>
          <p className="lede">Want a service, want to provide one, or want to work with us as a third party? Start here. It covers all four services.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Three ways to join</h2>
          <ul className="why-cards ways">
            <li>
              <Icon name="home" size={22} />
              <h3>I want a service</h3>
              <p>Book solar or wind installation, panel cleaning, e-bike charging or EV help. Each service has its own short form.</p>
              <div className="way-links">
                {services.map((s) => <Link key={s.id} to={`${s.path}/book`}>{s.short}</Link>)}
              </div>
            </li>
            <li>
              <Icon name="user" size={22} />
              <h3>I want to provide a service</h3>
              <p>Installers, electricians, cleaning crews, shop owners who can host a charging station, and EV stations, technicians and mobile chargers.</p>
              <div className="way-links"><a href="#apply">Apply below</a><Link to="/connect/partners">EV Connect form</Link></div>
            </li>
            <li>
              <Icon name="chat" size={22} />
              <h3>I want to work as a third party</h3>
              <p>Refer customers, supply equipment, or bring a company, housing society or school for a group deal.</p>
              <div className="way-links"><a href="#apply">Apply below</a></div>
            </li>
          </ul>
          <div className="split after">
            <div>
              <h3>What happens after you apply</h3>
              <ol className="next-steps">{nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            <div>
              <h3>Your application status</h3>
              <dl className="level-list">
                <div><dt>Pending</dt><dd>We have your application and are reviewing it.</dd></div>
                <div><dt>Approved</dt><dd>We want to work with you. We call you to agree the details in writing.</dd></div>
                <div><dt>Rejected</dt><dd>Not this time. We tell you why.</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-mist" id="terms">
        <div className="wrap narrow">
          <p className="step-tag">Step 1 of 2</p>
          <h2>Partner terms</h2>
          <p className="intro">Please read these before you apply. {TERMS[0].toUpperCase() + TERMS.slice(1)}.</p>
          <ol className="terms">{terms.map(([h, t]) => <li key={h}><b>{h}.</b> {t}</li>)}</ol>
          <label className="agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>I have read the partner terms and I agree to them.</span>
          </label>
          {agreed && <p className="agree-next"><a href="#apply">Continue to the application form</a></p>}
          <p className="src">A draft for a student project, not legal advice. EV Connect partners also agree to the <Link to="/connect/partners#terms">EV Connect terms</Link>.</p>
        </div>
      </section>

      <section className="band" id="apply">
        <div className="wrap book">
          <div>
            {done
              ? (
                <div aria-live="polite">
                  <h2>Application {done.id} received</h2>
                  <p className="lede">
                    Your application is under review. The {done.team} team will contact you.{' '}
                    {done.sent ? 'It has reached the team.' : 'For now it is not sent anywhere: share it with the team on WhatsApp.'}
                    {done.saved && <> Follow its status under <Link to="/requests">My requests</Link>.</>}
                  </p>
                  <h3>What happens next</h3>
                  <ol className="next-steps">{nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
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
                  <h2>Apply as a partner</h2>
                  <Form agreed={agreed} onDone={finish} />
                </>
              )}
          </div>
          <aside className="result">
            <h3>Who reads your application</h3>
            <p>The team for the service you chose. Ideas for more than one service go to the whole VoltSun team.</p>
            <h3>Money</h3>
            <p>Applying is free. Any payment, fee or commission is agreed in writing before work starts.</p>
            <h3>Your documents</h3>
            <p>Used only for your application. Customers never see them.</p>
          </aside>
        </div>
      </section>
    </>
  )
}
