import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { care, rs } from '../data.js'

const plans = [
  { id: 'visit', label: 'One visit', note: 'Cleaning and visual check' },
  { id: 'monthly', label: 'Monthly plan', note: '1 cleaning, check-up and report each month' },
  { id: 'quarterly', label: 'Quarterly plan', note: '2 cleanings and a full check-up each quarter' },
]

export default function Care() {
  const [panels, setPanels] = useState(12)
  const [plan, setPlan] = useState('visit')
  const [birds, setBirds] = useState(false)
  const extra = Math.max(0, panels - care.included)
  const p = plans.find((x) => x.id === plan)
  const quoteOnly = plan !== 'visit' && extra > 0
  const base = plan === 'visit' ? care.visit + extra * care.extraPanel : care[plan]
  const per = { visit: '', monthly: ' / month', quarterly: ' / quarter' }[plan]

  return (
    <>
      <ServiceHead id="care" title="Clean panels, more units, safe hands">
        A trained two-person team washes your panels with soft brushes and filtered
        water, checks the system and sends you before and after photos.
      </ServiceHead>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>Work out your price</h2>
            <label className="range">
              <span>Panels on your roof <output>{panels}</output></span>
              <input type="range" min="2" max="40" value={panels} onChange={(e) => setPanels(+e.target.value)} />
            </label>
            <fieldset className="opts opts-3">
              <legend>How often?</legend>
              {plans.map((o) => (
                <label key={o.id} className={plan === o.id ? 'on' : ''}>
                  <input type="radio" name="plan" checked={plan === o.id} onChange={() => setPlan(o.id)} />
                  <span>{o.label}</span>
                </label>
              ))}
            </fieldset>
            <label className="tick">
              <input type="checkbox" checked={birds} onChange={() => setBirds(!birds)} />
              Add bird-proof mesh, from {rs(care.birdproof)} once
            </label>
          </div>
          <div className="result" aria-live="polite">
            <p>{p.note}</p>
            {quoteOnly
              ? <><p className="big">From {rs(base)}{per}</p><p>Plan prices cover up to 10 panels. With {panels} panels we will confirm the exact price for you.</p></>
              : <><p className="big">{rs(base)}{per}</p><p>{plan === 'visit'
                  ? extra > 0 ? `${rs(care.visit)} for the first 10 panels, then ${extra} more at ${rs(care.extraPanel)} each.` : 'Flat price for up to 10 panels.'
                  : 'Covers up to 10 panels.'}</p></>}
            {birds && <p>Plus bird-proofing from {rs(care.birdproof)}, paid once.</p>}
            <Link className="btn" to={`/book?service=care&panels=${panels}&plan=${plan}${birds ? '&birds=1' : ''}`}>Book a cleaning</Link>
            <p className="src">Proposed prices, to be confirmed through our field survey. Shops, schools and factories get a custom quotation.</p>
          </div>
        </div>
      </section>

      <section className="band band-ink">
        <div className="wrap">
          <h2>Dust takes your units quietly</h2>
          <div className="dust">
            <div><div className="dust-bar"><i style={{ width: '100%' }} /></div><p><strong>Clean panel</strong> Full output</p></div>
            <div><div className="dust-bar"><i style={{ width: '90%' }} /></div><p><strong>Lightly soiled</strong> 10% lost</p></div>
            <div><div className="dust-bar"><i style={{ width: '60%' }} /></div><p><strong>Heavily soiled</strong> 40% lost</p></div>
          </div>
          <p className="src">Source: Ullah et al. (2019), Renewable Energy, soiling study in Lahore</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How a visit works</h2>
          <Steps items={[
            ['Book', 'Send your panel count and location.'],
            ['Visit', 'The team arrives with soft brushes, filtered water and harnesses.'],
            ['Clean and check', 'We wash the panels and check wiring, mounting and inverter.'],
            ['Report', 'You get photos, and a reminder for the next visit.'],
          ]} />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>Why not send someone up with a bucket?</h2>
            <ul className="plain">
              <li>Roof climbing without a harness is dangerous.</li>
              <li>Hard brushes scratch the glass, and scratches stay.</li>
              <li>A loose wire goes unnoticed until something fails.</li>
            </ul>
          </div>
          <div>
            <h2>Where we start</h2>
            <p>
              Homes in DHA, Clifton, Gulshan, PECHS and Johar with 10 to 30 panels, along
              with shops and small offices. Schools, clinics and mosques come next.
            </p>
          </div>
        </div>
      </section>

      <Next id="charge">Clean panels also power our e-bike station.</Next>
    </>
  )
}
