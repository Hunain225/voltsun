import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from '../components/Media.jsx'
import { byId, contact } from '../data.js'
import { cleanPhone, online, send } from '../db.js'
import { keep, newId } from '../requests.js'

const team = [['Syed Umer Shah', 'install'], ['Hunain Naveed', 'care'], ['Hassam Ali', 'charge'], ['Ubaid Raza', 'connect']]

export function About() {
  return (
    <>
      <section className="plan-head">
        <div className="wrap">
          <h1>About VoltSun</h1>
          <p className="lede">
            Four students each planned a solar or EV business on their own. The plans
            fitted together, so we joined them into one company.
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap with-photo">
          <div>
            <h2>Why we exist</h2>
            <p>
              Solar and electric vehicles are spreading quickly in Pakistan. Buying the
              equipment is the easy part. Fitting it safely, keeping it clean, charging it
              and getting it repaired are harder, and they are usually different people.
            </p>
            <p>VoltSun puts those services behind one name, so customers know who to call.</p>
          </div>
          <Photo n="care-brush" alt="A worker in a helmet and gloves cleaning a row of panels with a long soft brush" />
        </div>
      </section>
      <section className="band band-mist">
        <div className="wrap">
          <h2>What we care about</h2>
          <dl className="who who-2">
            <div><dt>Safety first</dt><dd>Harnesses on roofs, and only qualified people on electrical and high-voltage work.</dd></div>
            <div><dt>Honest prices</dt><dd>Written quotations, and every estimate on this site is labelled as one.</dd></div>
            <div><dt>Small pilots</dt><dd>Each service is tested with real customers before it grows.</dd></div>
            <div><dt>Real information</dt><dd>Sample data is marked as sample, and reviews will come only from real customers.</dd></div>
          </dl>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>The team</h2>
          <p className="intro">BS Computer Science students at Sindh Madressatul Islam University, Karachi.</p>
          <ul className="team">
            {team.map(([n, id]) => (
              <li key={n}><strong>{n}</strong><span>{byId[id].venture}</span><Link to={byId[id].path}>{byId[id].name}</Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

const topics = ['A question about a service', 'A price or quotation', 'Partnering with VoltSun', 'Something on this website', 'Other']

export function Contact() {
  const [v, setV] = useState({ name: '', phone: '', topic: topics[0], msg: '' })
  const [ready, setReady] = useState('')
  const [sent, setSent] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const wa = (text) => `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`

  return (
    <section className="band">
      <div className="wrap book">
        <div>
          <h1>Contact us</h1>
          <p className="lede">
            {contact.whatsapp
              ? 'Send us a message on WhatsApp and a team member will reply.'
              : online
                ? 'VoltSun is not open yet, so there is no public phone number. Send us a message here and a team member will reply on your mobile number.'
                : 'VoltSun is not open yet, so there is no public phone number. We will publish one at launch. Until then, write your message here and share it with a team member.'}
          </p>
          <form onSubmit={async (e) => {
            e.preventDefault()
            const text = `Message for VoltSun\nFrom: ${v.name}${v.phone ? `\nMobile: ${v.phone}` : ''}\nTopic: ${v.topic}\n\n${v.msg}`
            setReady(text)
            if (!online) return
            setBusy(true)
            const row = { id: newId(), kind: 'contact', label: `Message: ${v.topic}`, name: v.name.trim(), phone: v.phone ? cleanPhone(v.phone) : null, message: text, details: { topic: v.topic } }
            const out = await send(row)
            if (out.ok) keep(row, true, { status: 'Received' })
            setSent({ ...out, id: row.id })
            setBusy(false)
          }}>
            <div className="fields">
              <label><span>Your name</span><input required minLength="2" value={v.name} onChange={set('name')} /></label>
              {online && <label><span>Mobile number, for our reply</span><input required type="tel" pattern="(\+92|0)3[0-9]{2}( |-)?[0-9]{7}" title="A Pakistani mobile number, like 0300 1234567" placeholder="0300 1234567" value={v.phone} onChange={set('phone')} /></label>}
              <label><span>Topic</span><select value={v.topic} onChange={set('topic')}>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="full"><span>Your message</span><textarea required minLength="10" rows="5" value={v.msg} onChange={set('msg')} /></label>
            </div>
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : online ? 'Send my message' : 'Prepare my message'}</button>
          </form>
          {online && sent && <p className={sent.ok ? 'notice after' : 'form-error after'} role="status">{sent.ok ? <>Thank you. Your message <strong>{sent.id}</strong> has reached the team. We will reply on your mobile, and the reply also appears in <Link to="/requests">My requests</Link>.</> : sent.error}</p>}
          {ready && !sent?.ok && !busy && (
            <div className="after" aria-live="polite">
              <pre className="ticket">{ready}</pre>
              <div className="actions">
                <a className="btn" href={wa(ready)} target="_blank" rel="noreferrer">Open in WhatsApp</a>
              </div>
            </div>
          )}
        </div>
        <aside className="result">
          <h3>Looking for something quick?</h3>
          <ul className="plain">
            <li><Link to="/book">Book a service</Link></li>
            <li><Link to="/requests">See or cancel your requests</Link></li>
            <li><Link to="/connect/partners">Join EV Connect as a partner</Link></li>
            <li><Link to="/faq">Read common questions</Link></li>
          </ul>
        </aside>
      </div>
    </section>
  )
}

const faq = [
  ['Is VoltSun a real company?', 'Not yet. It is a student project by four people, and this website shows how the company would work. Nothing here is operating today.'],
  ['Are the prices final?', 'No. They come from our reports and from published market prices. Each one is marked as an estimate, a proposed price or a sample.'],
  ['Does my booking reach anyone?', online
    ? 'Yes. It goes to the VoltSun student team, who can reply and answer questions. VoltSun is not trading yet, so it cannot carry out paid work. Check or cancel it any time under My requests.'
    : 'Not automatically. Your request is saved in your browser with a booking ID. It reaches a team member only if you share it, for example on WhatsApp.'],
  ['Where would VoltSun work?', 'Installation, panel care and EV Connect start in Karachi. The first e-bike charging station is planned for Uthal.'],
  ['How often should solar panels be cleaned?', 'It depends on dust, birds and how much your output drops. Panel Care offers single visits and monthly or quarterly plans, and suggests a schedule after the first visit.'],
  ['Does a wind turbine make sense on my roof?', 'Usually not in Karachi. The average wind is around 4.2 m/s, which is low for power. We sell a turbine only after measuring the wind at your site.'],
  ['What does charging an e-bike cost?', 'The trial price is Rs 150 an hour at a solar station. Bring your own charger and connector.'],
  ['Are the EV stations on the map real?', 'No. They are samples that show how the directory will work. Real stations appear only after we verify them.'],
  ['What do EV Connect partners pay?', `A proposed Rs 5,000 to join, Rs 3,000 a month for the dashboard and 8% of bookings made through EV Connect. These may change after we talk to partners.`],
  ['Who works on my roof or my car?', 'Trained staff with safety equipment. Electrical and high-voltage work goes only to qualified people.'],
]

export function Faq() {
  return (
    <section className="band">
      <div className="wrap">
        <h1 className="page-title">Questions and answers</h1>
        <div className="qa">
          {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
        <p className="after">Still have a question? <Link to="/contact">Contact us</Link>.</p>
      </div>
    </section>
  )
}

export function Policies() {
  return (
    <section className="band">
      <div className="wrap narrow prose-page">
        <h1>Privacy, terms and disclaimer</h1>
        <p className="lede">Plain-language drafts for a student project. A lawyer would review them before launch.</p>

        <h2 id="privacy">Privacy</h2>
        <ul className="plain">
          <li>This website has no accounts, no analytics and no advertising trackers.</li>
          {online
            ? (
              <>
                <li>When you send a booking, report, message or partner application, we store what you typed, including your name and mobile number, in our database at Supabase. Only VoltSun team members can read it.</li>
                <li>We use your details only to reply to that request. We do not sell or share them.</li>
                <li>Partner documents are stored privately and only the team can open them.</li>
                <li>Your location is read only when you press “Use my location”, and is sent only as part of that request.</li>
                <li>A copy of your requests also stays in your browser, so you can find them under My requests.</li>
                <li>To have your data deleted, send us a message from the <Link to="/contact">contact page</Link> with your booking ID.</li>
              </>
            )
            : (
              <>
                <li>Bookings, reports and partner applications are saved only in your own browser. We do not receive them unless you share them.</li>
                <li>Your location is read only when you press “Use my location”, and only goes into your own request text.</li>
                <li>Files you pick in the partner form stay on your device. Only their names are written into the application.</li>
              </>
            )}
          <li>The site is hosted on Vercel, which keeps standard server logs such as IP addresses for security.</li>
          <li>To delete what is saved, remove it under <Link to="/requests">My requests</Link> or clear your browser data.</li>
        </ul>

        <h2 id="terms">Terms</h2>
        <ul className="plain">
          <li>VoltSun is a proposed business and is not trading. Using this site does not create a contract.</li>
          <li>A booking is a request. It becomes a booking only when a team member or partner confirms it. Until VoltSun launches, no paid work is carried out.</li>
          <li>Prices are estimates until you receive a written quotation.</li>
          <li>Partner fees are proposals and may change before launch.</li>
        </ul>

        <h2 id="disclaimer">Disclaimer</h2>
        <ul className="plain">
          <li>Figures come from the members’ course reports and public sources. They are planning numbers, not results.</li>
          <li>Stations, technicians and their details are samples, not real businesses.</li>
          <li>Photos show similar work and places, not VoltSun staff or projects. See <Link to="/credits">photo credits</Link>.</li>
          <li>Nothing here is engineering, electrical or financial advice. Do not work on solar wiring, turbines or EV batteries yourself.</li>
        </ul>
      </div>
    </section>
  )
}
