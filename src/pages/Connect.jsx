import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { Range } from '../components/Toys.jsx'
import { RoadRescue } from '../components/Scenes.jsx'
import { connectors, partnerFees, rs, sampleStations, sampleTechs } from '../data.js'
import { online, send } from '../db.js'
import { keep, newId } from '../requests.js'
import { asStation, usePartners } from '../partners.js'

const ago = (m) => (m < 60 ? `${m} min ago` : `${Math.round(m / 60)} hours ago`)
const tone = { Free: 'free', Busy: 'busy', Offline: 'off' }
const StationMap = lazy(() => import('../components/LiveMap.jsx'))
const directions = (s) => (s.real && s.lat
  ? `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.real ? [s.name, s.place, s.area].filter(Boolean).join(', ') : `${s.area}, Karachi`)}`)
// Straight-line distance in km
const far = (a, b) => {
  const r = (x) => (x * Math.PI) / 180
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
const kmText = (k) => (k < 1 ? `${Math.round(k * 1000)} m away` : `${k < 10 ? k.toFixed(1) : Math.round(k)} km away`)
const stName = (s) => (s.real ? s.name : `Sample station ${s.id}`)
const dateOf = (t) => (t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

// Every listing says how far it has been checked, and what that means
function Badge({ p }) {
  if (!p.real && !p.level) {
    return <><p className="sample">Sample</p><p className="badge-why">Made up to show how the directory works. Not a real business.</p></>
  }
  return p.level === 'verified'
    ? <><p className="verified">Verified</p><p className="badge-why">The EV Connect team has checked the documents and visited.</p></>
    : <><p className="listed">Listed, not yet verified</p><p className="badge-why">Details come from the owner. Documents and a visit are not checked yet.</p></>
}

const problems = ['Rate per kWh', 'Connector or power', 'Opening hours', 'Status (free, busy or offline)', 'Location', 'The station has closed']

// Drivers tell us when a listing is wrong
function Report({ st }) {
  const [open, setOpen] = useState(false)
  const [what, setWhat] = useState(problems[0])
  const [note, setNote] = useState('')
  const [done, setDone] = useState('')

  const report = async (e) => {
    e.preventDefault()
    const id = newId()
    const text = [`EV Connect report ${id}`, `Station: ${stName(st)}${st.area ? `, ${st.area}` : ''}`, `Wrong: ${what}`, note && `Details: ${note}`].filter(Boolean).join('\n')
    const row = { id, kind: 'report', service: 'connect', label: 'Wrong information report', message: text, details: { station: st.id, what, note } }
    const sent = await send(row)
    keep(row, sent.ok, { status: sent.ok ? 'Received' : 'Saved' })
    setDone({ id, sent: sent.ok })
  }

  if (done) return <p className="notice" role="status">Thank you. {done.sent ? <>Report {done.id} has reached the EV Connect team.</> : <>Report {done.id} is saved under <Link to="/requests">My requests</Link>{online ? ', where you can send it again.' : '. In the live app it goes straight to the EV Connect team.'}</>}</p>
  if (!open) return <button type="button" className="link" onClick={() => setOpen(true)}>Report wrong information</button>
  return (
    <form className="report" onSubmit={report}>
      <label><span>What is wrong?</span>
        <select value={what} onChange={(e) => setWhat(e.target.value)}>{problems.map((p) => <option key={p}>{p}</option>)}</select>
      </label>
      <label><span>Details (optional)</span><input value={note} onChange={(e) => setNote(e.target.value)} maxLength="200" /></label>
      <div className="actions">
        <button className="btn btn-sm">Send report</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  )
}

function StationCard({ st }) {
  if (st.real) {
    return (
      <div className="result st-card" aria-live="polite">
        <Badge p={st} />
        <h3>{st.name}</h3>
        <p>{[st.place, st.area].filter(Boolean).join(', ')}</p>
        <p className="st-status unknown"><b>Live status not shared yet</b> {st.since ? `Last updated ${dateOf(st.since)}` : ''}</p>
        <dl className="st-facts">
          <div><dt>Connectors</dt><dd>{st.plug}</dd></div>
          <div><dt>Power</dt><dd>{st.kw ? `${st.kw} kW` : 'Ask the station'}</dd></div>
          <div><dt>Price</dt><dd>{st.rate ? `${rs(st.rate)} per kWh` : 'Shown when you book'}</dd></div>
          <div><dt>Hours</dt><dd>{st.hours}</dd></div>
          {st.chargers && <div><dt>Chargers</dt><dd>{st.chargers}</dd></div>}
          <div><dt>Contact</dt><dd>Book here and EV Connect puts you in touch</dd></div>
          <div><dt>NEECA registration</dt><dd>{st.neeca ? (st.level === 'verified' ? 'Checked by EV Connect' : 'Number given, not checked yet') : 'Not provided yet'}</dd></div>
        </dl>
        <div className="actions">
          <Link className="btn" to={`/connect/book?type=station&station=${st.id}${st.plugs[0] ? `&plug=${encodeURIComponent(st.plugs[0])}` : ''}`}>Book a slot</Link>
          <a className="btn btn-ghost" href={directions(st)} target="_blank" rel="noreferrer">Get directions</a>
        </div>
        <Report key={st.id} st={st} />
      </div>
    )
  }
  return (
    <div className="result st-card" aria-live="polite">
      <Badge p={st} />
      <h3>Sample station {st.id}</h3>
      <p>{st.place}, {st.area}, Karachi</p>
      <p className={`st-status ${tone[st.status]}`}><b>{st.status}</b> Updated {ago(st.updated)}</p>
      <dl className="st-facts">
        <div><dt>Connector</dt><dd>{st.plug}</dd></div>
        <div><dt>Power</dt><dd>{st.kw} kW</dd></div>
        <div><dt>Price</dt><dd>{rs(st.rate)} per kWh</dd></div>
        <div><dt>Hours</dt><dd>{st.hours}</dd></div>
        <div><dt>Contact</dt><dd>Shared once the station is verified</dd></div>
        <div><dt>NEECA registration</dt><dd>Not verified yet. We show it only after checking it.</dd></div>
      </dl>
      <div className="actions">
        {st.status === 'Offline'
          ? <span className="btn btn-off" aria-disabled="true">Offline, booking closed</span>
          : <Link className="btn" to={`/connect/book?type=station&station=${st.id}&plug=${encodeURIComponent(st.plug)}`}>Book a slot</Link>}
        <a className="btn btn-ghost" href={directions(st)} target="_blank" rel="noreferrer">Get directions</a>
      </div>
      <Report key={st.id} st={st} />
    </div>
  )
}

function ChargeCost({ st }) {
  const [battery, setBattery] = useState(50)
  const [from, setFrom] = useState(20)
  const [to, setTo] = useState(80)
  const into = (battery * Math.max(0, to - from)) / 100
  const billed = into * 1.1
  if (!st.rate || !st.kw) {
    return <p className="notice">{stName(st)} has not shared its {st.rate ? 'charger power' : 'rate per kWh'} with us yet, so we cannot estimate a cost. Pick another station to compare.</p>
  }
  const mins = Math.round((billed / st.kw) * 60)
  const time = mins < 60 ? `${mins} minutes` : `${Math.floor(mins / 60)} h ${mins % 60} min`
  return (
    <div className="split">
      <div>
        <Range label="Battery size" value={battery} onChange={setBattery} min={20} max={120} show={`${battery} kWh`} />
        <Range label="Charge now" value={from} onChange={setFrom} min={0} max={95} step={5} show={`${from}%`} />
        <Range label="Charge to" value={to} onChange={setTo} min={10} max={100} step={5} show={`${to}%`} />
        <p className="src">Your battery size is in the car’s manual or app. Most cars charge slowly above 80%.</p>
      </div>
      <div className="result" aria-live="polite">
        <p>At {stName(st)}, {rs(st.rate)} per kWh</p>
        {to <= from
          ? <p className="big">Pick a higher target</p>
          : (
            <>
              <p className="big">About {rs(billed * st.rate)}</p>
              <p>{into.toFixed(1)} kWh goes into the battery. With 10% lost as heat while charging, you pay for {billed.toFixed(1)} kWh.</p>
              <p>About {time} at {st.kw} kW.</p>
            </>
          )}
        <p className="src">An estimate. The final bill depends on the station’s meter and rate.</p>
      </div>
    </div>
  )
}

export default function Connect() {
  const [plug, setPlug] = useState('All')
  const [picked, setPicked] = useState(null)
  const [me, setMe] = useState(null)
  const partners = usePartners()
  const real = partners.filter((p) => p.type === 'station').map(asStation)
  const techs = partners.filter((p) => p.type === 'tech')
  const mobiles = partners.filter((p) => p.type === 'mobile')
  const list = [...real, ...sampleStations]
    .filter((s) => plug === 'All' || (s.real ? s.plugs.includes(plug) : s.plug === plug))
    .map((s) => (me && s.lat ? { ...s, km: far(me, s) } : s))
  if (me) list.sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9))
  const st = list.find((s) => s.id === picked) ?? list[0] ?? sampleStations[0]

  return (
    <>
      <ServiceHead
        id="connect"
        title="Find a charger, get mobile charging, or call an EV technician"
        actions={[['#find', 'Find a station'], ['/connect/book?type=mobile', 'Mobile charging'], ['/connect/book?type=technician', 'EV technician']]}
        note="Pilot: the team confirms every booking by hand. You pay nothing until your slot is confirmed."
      >
        One place for EV drivers to reach charging stations, mobile charging partners
        and technicians trained on electric vehicles.
      </ServiceHead>

      <section className="band" id="find">
        <div className="wrap">
          <h2>Find a charging station</h2>
          <p className="intro">
            {real.length
              ? <>{real.length === 1 ? 'One partner station is' : `${real.length} partner stations are`} listed first. Each one says whether it is verified or only listed. The rest are sample data that shows how the directory will work.</>
              : 'Every station here is sample data that shows how the directory will work. Real stations appear here as soon as the EV Connect team lists them.'}
          </p>
          <div className="seg" role="group" aria-label="Connector type">
            {['All', ...connectors].map((p) => (
              <button key={p} type="button" aria-pressed={plug === p} onClick={() => setPlug(p)}>{p}</button>
            ))}
          </div>
          <div className="split finder">
            <div>
              <Suspense fallback={<div className="lm-wrap"><div className="lm lm-wait">Loading the map…</div></div>}>
                <StationMap list={list} picked={st.id} onPick={setPicked} me={me} onMe={(p) => { setMe(p); setPicked(null) }} />
              </Suspense>
              <ul className="lm-key" aria-label="Map key">
                <li><i className="is-real" />Verified station</li>
                <li><i className="is-listed" />Listed, not yet verified</li>
                <li><i />Sample, free</li>
                <li><i className="is-busy" />Sample, busy</li>
                <li><i className="is-off" />Sample, offline</li>
              </ul>
              <p className="map-note">
                {st.real && !st.lat
                  ? <>{st.name} has no map pin yet. Use Get directions to find it.</>
                  : 'Sample stations sit at the centre of their area. Partner stations show where the owner placed them.'}
              </p>
              <fieldset className="stations">
                <legend className="vh">Stations</legend>
                {list.map((s) => (
                  <label key={s.id} className={st.id === s.id ? 'on' : ''}>
                    <input type="radio" name="st" checked={st.id === s.id} onChange={() => setPicked(s.id)} />
                    <span className="st-name">{stName(s)}<small>{s.km != null ? `${s.area} · ${kmText(s.km)}` : s.area}</small></span>
                    <span>{s.plug}<small>{s.kw ? `${s.kw} kW` : 'Power not given'}</small></span>
                    <span>{s.rate ? rs(s.rate) : 'Ask'}<small>per kWh</small></span>
                    {s.real
                      ? s.level === 'verified' ? <span className="free st-verified">Verified</span> : <span className="st-listed">Listed</span>
                      : <span className={tone[s.status]}>{s.status}</span>}
                  </label>
                ))}
              </fieldset>
            </div>
            <StationCard st={st} />
          </div>
        </div>
      </section>

      <section className="band band-mist" id="techs">
        <div className="wrap">
          <h2>EV technicians near you</h2>
          <p className="intro">{techs.length ? 'Partner technicians come first, each marked verified or listed, then sample listings.' : 'Sample listings. Real technicians are added after the EV Connect team reviews them.'}</p>
          <ul className="techs">
            {techs.map((t) => (
              <li key={t.id} className={t.level === 'verified' ? 'is-real' : 'is-listed'}>
                <Badge p={{ ...t, real: true }} />
                <h3>{t.name}</h3>
                <p>{t.cover || t.area}</p>
                {t.skills.length > 0 && <ul className="tags">{t.skills.map((k) => <li key={k}>{k}</li>)}</ul>}
                <p className="tech-row"><span>Visit charge</span><b>{t.visit ? rs(t.visit) : 'Shown when you book'}</b></p>
                <p className="tech-row"><span>EV experience</span><b>{t.years ? `${t.years} ${t.years === 1 ? 'year' : 'years'}` : 'Not given'}</b></p>
                {t.availability && <p className="tech-row"><span>Available</span><b>{t.availability}</b></p>}
              </li>
            ))}
            {sampleTechs.map((t) => (
              <li key={t.id}>
                <p className="sample">Sample</p>
                <h3>Technician {t.id.slice(1)}</h3>
                <p>{t.area}</p>
                <ul className="tags">{t.skills.map((k) => <li key={k}>{k}</li>)}</ul>
                <p className="tech-row"><span>Visit charge</span><b>{rs(t.visit)}</b></p>
                <p className="tech-row"><span>Verification</span><b className={t.check === 'Training checked' ? 'free' : 'busy'}>{t.check}</b></p>
              </li>
            ))}
          </ul>
          <div className="warn" role="note">
            <strong>High voltage can kill.</strong> Never open the battery pack or touch the
            orange cables. Only trained technicians should work on them.
            <p className="rescue">In immediate danger, such as smoke, fire or a crash, move away from the car and call <a href="tel:1122"><b>Rescue 1122</b></a> first.</p>
          </div>
          <Link className="btn after" to="/connect/book?type=technician">Describe your fault</Link>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>What will this charge cost?</h2>
          <p className="intro">Uses the station you picked on the map. Change the station to compare.</p>
          <ChargeCost st={st} />
        </div>
      </section>

      <section className="band band-ink">
        <div className="wrap">
          <h2>Stuck without a charge?</h2>
          <p className="intro">An electric car runs flat far from a charger. See what EV Connect does next.</p>
          <RoadRescue />
          {mobiles.length > 0 && (
            <>
              <h3 className="partners-h">Mobile charging partners</h3>
              <ul className="partner-cards">
                {mobiles.map((m) => (
                  <li key={m.id}>
                    <Badge p={{ ...m, real: true }} />
                    <h4>{m.name}</h4>
                    <p>{m.cover || m.area}</p>
                    {m.capacity && <p className="tech-row"><span>Equipment</span><b>{m.capacity}</b></p>}
                    {m.plugs.length > 0 && <ul className="tags">{m.plugs.map((k) => <li key={k}>{k}</li>)}</ul>}
                    <p className="tech-row"><span>Service charge</span><b>{m.fee ? rs(m.fee) : 'Shown before you confirm'}</b></p>
                  </li>
                ))}
              </ul>
              <Link className="btn after" to="/connect/book?type=mobile">Request mobile charging</Link>
            </>
          )}
          <dl className="who rescue-facts">
            <div><dt>Service charge</dt><dd>Set by the partner and shown before you confirm.</dd></div>
            <div><dt>Arrival time</dt><dd>Shown once a partner accepts your request.</dd></div>
            <div><dt>Coverage</dt><dd>One pilot area first, announced at launch.</dd></div>
          </dl>
          <p className="src block-note">Help depends on a partner being free near you, so it cannot be promised every time.</p>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap with-photo flip">
          <div>
            <h2>Own a station or a workshop?</h2>
            <p>List your station, mobile charging service or workshop and take requests from EV drivers. Joining is free during the pilot.</p>
            <dl className="fees">
              <div><dt>{rs(partnerFees.onboarding)}</dt><dd>once, after the pilot</dd></div>
              <div><dt>{rs(partnerFees.monthly)}</dt><dd>a month for the dashboard, after the pilot</dd></div>
              <div><dt>{partnerFees.commission}%</dt><dd>of bookings made through EV Connect, after the pilot</dd></div>
            </dl>
            <p className="src">Proposed fees for later, to be tested with partners and agreed in writing first.</p>
            <Link className="btn" to="/connect/partners">Apply as a partner</Link>
          </div>
          <Photo n="ev-green" alt="An electric car plugged into a public fast charger" />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Ratings and reviews</h2>
          <p>
            No reviews yet. When a booking is marked done, the driver can rate it from 1 to 5
            in <Link to="/requests">My requests</Link>. Only drivers who completed a booking can
            rate, so every rating is from a real customer.
          </p>
        </div>
      </section>

      <Next to="/connect/idea" label="Read the idea">The four problems EV Connect brings together</Next>
    </>
  )
}
