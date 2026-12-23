import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { BaySim } from '../components/Toys.jsx'
import { SolarBay } from '../components/Scenes.jsx'
import { chargeSites, rs, station } from '../data.js'

const SiteMap = lazy(() => import('../components/LiveMap.jsx'))
const far = (a, b) => {
  const r = (x) => (x * Math.PI) / 180
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
// Pins: the pilot is green with a tick, planned spots are blue with their number
const pins = chargeSites.map((c) => ({ ...c, real: c.status === 'Pilot', title: `${c.name} (${c.status.toLowerCase()})` }))

function Sites() {
  const [picked, setPicked] = useState(null)
  const [me, setMe] = useState(null)
  const list = pins.map((c) => (me ? { ...c, km: far(me, c) } : c))
  if (me) list.sort((a, b) => a.km - b.km)
  const on = list.find((c) => c.id === picked) ?? list[0]
  return (
    <div className="split finder">
      <div>
        <Suspense fallback={<div className="lm-wrap"><div className="lm lm-wait">Loading the map…</div></div>}>
          <SiteMap list={list} picked={on.id} onPick={setPicked} me={me} onMe={(p) => { setMe(p); setPicked(null) }} />
        </Suspense>
        <ul className="lm-key" aria-label="Map key">
          <li><i className="is-real" />Pilot station</li>
          <li><i />Planned location</li>
        </ul>
        <p className="map-note">Planned spots are approximate and need a site owner to agree first.</p>
      </div>
      <div className="site-list">
        <ul>
          {list.map((c) => (
            <li key={c.id}>
              <button type="button" aria-pressed={on.id === c.id} onClick={() => setPicked(c.id)}>
                <span className={`site-no ${c.real ? 'is-real' : ''}`}>{c.real ? '✓' : c.id}</span>
                <span><b>{c.name}</b><small>{c.area}{c.km != null ? ` · ${c.km < 10 ? c.km.toFixed(1) : Math.round(c.km)} km away` : ''}</small></span>
                <em className={c.real ? 'is-real' : ''}>{c.status}</em>
              </button>
            </li>
          ))}
        </ul>
        <div className="site-card" aria-live="polite">
          <h3>{on.name}</h3>
          <p>{on.why}.</p>
          <p className="muted">{on.status === 'Pilot' ? 'The first station, opening for a two-month pilot.' : 'A proposed location. We open it if the pilot goes well and a site owner agrees.'}</p>
          <Link className="btn" to={`/charge/book?type=bay&spot=${on.id}`}>{on.status === 'Pilot' ? 'Book a bay here' : 'Ask for a bay here'}</Link>
        </div>
      </div>
    </div>
  )
}

export default function Charge() {
  return (
    <>
      <ServiceHead id="charge" title={<>Charge your <span className="keep">e-bike</span> on sunlight for Rs 150 an hour</>}>
        Public stations with metered bays. Solar panels fill a battery, so charging
        continues through load-shedding. Bring your own charger and connector.
      </ServiceHead>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Ride in on empty, ride out charged</h2>
          <p className="intro">A rider with a flat battery and nowhere to charge. Press the button to bring them to the station.</p>
          <SolarBay />
          <p className="src block-note">The picture is a demonstration of the planned station in Uthal.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Where the stations will be</h2>
          <p className="intro">Uthal comes first. After it, places where e-bikes crowd or the road is long: Karachi, Hyderabad, Hub and halfway along the M-9 motorway.</p>
          <Sites />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Run the station for a day</h2>
          <p className="intro">Five bays, {rs(station.price)} an hour. Can you cover the day’s costs?</p>
          <BaySim />
          <p className="src block-note">Each charge here is one hour, sped up. Break-even is 7 paid hours a day, before setup cost.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Using the station</h2>
          <Steps items={[
            ['Find a station near you'],
            ['Park in a free bay'],
            ['Plug in your own charger'],
            ['Pay Rs 150 an hour, cash or wallet'],
            ['Collect your bike'],
            ['Tell us how it went'],
          ]} />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap with-photo">
          <div>
            <h2>Who it is for</h2>
            <dl className="risks">
              <div><dt>Delivery riders</dt><dd>A quick top-up in the middle of a shift.</dd></div>
              <div><dt>Students</dt><dd>Plug in, go to class, come back to a charged bike.</dd></div>
              <div><dt>Daily commuters</dt><dd>A charging point when the office has none.</dd></div>
              <div><dt>Shop owners</dt><dd>Host a station and bring riders to your door. <Link to="/charge/book?type=host">Offer a site</Link></dd></div>
            </dl>
          </div>
          <Photo n="karachi-road" alt="Motorbikes, rickshaws and cars on a busy road in Karachi" />
        </div>
      </section>

      <section className="band">
        <div className="wrap narrow">
          <div>
            <h2>One station first, then more</h2>
            <p>
              The first station is planned for Uthal. It gets a two-month pilot, and the
              Karachi, Hyderabad and highway spots open only if riders use the first.
            </p>
            <ul className="plain">
              <li>Certified equipment and professional installation</li>
              <li>Fire extinguisher on site</li>
              <li>Daily bay check and monthly technician visit</li>
              <li>Grid backup for cloudy days</li>
              <li>Riders bring their own charger and connector, so every bike fits</li>
            </ul>
          </div>
        </div>
      </section>

      <Next to="/charge/idea" label="Read the idea">Why e-bike riders need a station like this</Next>
    </>
  )
}
