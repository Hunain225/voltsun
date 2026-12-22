import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { Range, WipePanel } from '../components/Toys.jsx'
import { BirdGuard } from '../components/Scenes.jsx'
import { care, estimate, rs } from '../data.js'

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
  const why = plan === 'visit'
    ? extra > 0 ? `${rs(care.visit)} for the first 10 panels, then ${extra} more at ${rs(care.extraPanel)} each.` : 'Flat price for up to 10 panels.'
    : extra > 0 ? `Plan prices cover up to 10 panels. With ${panels} panels we will confirm the exact price for you.` : 'Covers up to 10 panels.'

  return (
    <>
      <ServiceHead id="care" title="Clean panels, more units, safe hands">
        A trained two-person team washes your panels with soft brushes and filtered
        water, checks the system and sends you before and after photos.
      </ServiceHead>

      <section className="band band-ink">
        <div className="wrap">
          <h2>Dust takes your units quietly</h2>
          <WipePanel />
          <p className="src block-note">
            Loss of about 10% on lightly soiled and 40% on heavily soiled panels: Ullah et al.
            (2019), Renewable Energy, Lahore. The picture is a demonstration.
          </p>
        </div>
      </section>

      <section className="band band-mist" id="birds">
        <div className="wrap">
          <h2>Pigeons love the space under your panels</h2>
          <p className="intro">
            The gap under a solar panel is shady, dry and safe, so pigeons move in, build nests and
            cover the glass in droppings. Bird-proofing closes that gap with a mesh. Try it on this roof.
          </p>
          <BirdGuard />
          <h3 className="birds-h">How we bird-proof a roof</h3>
          <Steps items={[
            ['Clear out', 'We remove nests, feathers and droppings, then wash the panels.'],
            ['Fit the mesh', 'A strong coated mesh is clipped to the panel frames all the way round. Nothing is drilled into the panels.'],
            ['Check and report', 'We check the cables and fixings and send you before and after photos.'],
          ]} />
          <p className="birds-safe"><strong>The birds are not harmed.</strong> They simply cannot get under the panels any more, so they settle somewhere else.</p>
          <p className="src">The picture is a demonstration. Bird-proofing is a proposed add-on from {rs(care.birdproof)}, paid once and confirmed after we see your roof.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>Work out your price</h2>
            <Range label="Panels on your roof" value={panels} onChange={setPanels} min={2} max={40} />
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
              Add bird-proofing, from {rs(care.birdproof)} once
            </label>
            <p className="tick-help">Keeps pigeons from nesting under your panels. <a href="#birds">How it works</a></p>
          </div>
          <div className="result" aria-live="polite">
            <p>{p.note}</p>
            <p className="big">{estimate('care', { panels, plan }).price}</p>
            <p>{why}</p>
            {birds && <p>Plus bird-proofing from {rs(care.birdproof)}, paid once.</p>}
            <Link className="btn" to={`/care/book?panels=${panels}&plan=${plan}${birds ? '&birds=1' : ''}`}>Book a cleaning</Link>
            <p className="src">Proposed prices, to be confirmed through our field survey. Shops, schools and factories get a custom quotation.</p>
          </div>
        </div>
      </section>

      <section className="band band-mist">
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

      <section className="band">
        <div className="wrap with-photo">
          <div>
            <h2>Why not send someone up with a bucket?</h2>
            <ul className="plain">
              <li>Roof climbing without a harness is dangerous.</li>
              <li>Hard brushes scratch the glass, and scratches stay.</li>
              <li>A loose wire goes unnoticed until something fails.</li>
            </ul>
          </div>
          <Photo n="care-brush" alt="A worker in a helmet and gloves cleaning a row of panels with a long soft brush" />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap with-photo flip">
          <div>
            <h2>Where we start</h2>
            <p>
              Homes in DHA, Clifton, Gulshan, PECHS and Johar with 10 to 30 panels, along
              with shops and small offices. Schools, clinics and mosques come next.
            </p>
          </div>
          <Photo n="karachi" alt="The Karachi skyline seen from Clifton" cap="Clifton, Karachi" />
        </div>
      </section>

      <Next to="/care/idea" label="Read the idea">How dusty roofs next door became a business</Next>
    </>
  )
}
