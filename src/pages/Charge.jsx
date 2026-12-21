import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { rs, station } from '../data.js'

export default function Charge() {
  const [perDay, setPerDay] = useState(10)
  const revenue = perDay * station.price * station.days
  const surplus = revenue - station.monthlyCost
  const breakEven = Math.ceil(station.monthlyCost / (station.price * station.days))

  return (
    <>
      <ServiceHead id="charge" title="Charge your e-bike on sunlight for Rs 150">
        A public station with five metered bays. Solar panels fill a battery, so
        charging continues through load-shedding.
      </ServiceHead>

      <section className="band">
        <div className="wrap">
          <h2>Using the station</h2>
          <Steps items={[
            ['Find the station'],
            ['Park in a free bay'],
            ['Plug in your charger'],
            ['Pay by cash or wallet'],
            ['Collect your bike'],
            ['Tell us how it went'],
          ]} />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Who it is for</h2>
          <dl className="who">
            <div><dt>Delivery riders</dt><dd>A quick top-up in the middle of a shift.</dd></div>
            <div><dt>Students</dt><dd>Plug in, go to class, come back to a full battery.</dd></div>
            <div><dt>Daily commuters</dt><dd>A charging point when the office has none.</dd></div>
            <div><dt>Shop owners</dt><dd>Host a station and bring riders to your door. <Link to="/book?service=charge&type=host">Offer a site</Link></dd></div>
          </dl>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>How many charges keep it running?</h2>
            <p className="intro">Move the slider to see one station’s month.</p>
            <label className="range">
              <span>Paid charges per day <output>{perDay}</output></span>
              <input type="range" min="0" max="20" value={perDay} onChange={(e) => setPerDay(+e.target.value)} />
            </label>
            <p>
              The station covers its monthly costs at {breakEven} charges a day. Our plan
              expects 10, which is each bay used twice.
            </p>
          </div>
          <div className="result" aria-live="polite">
            <p>{surplus >= 0 ? 'Left over each month' : 'Short each month'}</p>
            <p className="big">{rs(Math.abs(surplus))}</p>
            <p>{rs(revenue)} earned over {station.days} days, less {rs(station.monthlyCost)} in running costs.</p>
            <p className="src">Estimates before tax and equipment replacement. This does not recover the Rs 600,000 setup cost.</p>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>What the station is made of</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">Item</th><th scope="col" className="n">Cost (Rs)</th></tr></thead>
                <tbody>
                  {[['4 kW solar panels and frame', '160,000'], ['Hybrid inverter and protection', '120,000'], ['Battery storage', '100,000'], ['Shed and stand', '80,000'], ['Five metered bays and wiring', '50,000'], ['Installation, signboard, transport, contingency', '90,000']].map(([a, b]) => (
                    <tr key={a}><th scope="row">{a}</th><td className="n">{b}</td></tr>
                  ))}
                </tbody>
                <tfoot><tr><th scope="row">Total</th><td className="n">600,000</td></tr></tfoot>
              </table>
            </div>
          </div>
          <div>
            <h2>One station first</h2>
            <p>
              The first site is planned for Uthal. It gets a two-month pilot, and we only
              open a second station if riders use the first.
            </p>
            <ul className="plain">
              <li>Certified equipment and professional installation</li>
              <li>Fire extinguisher on site</li>
              <li>Daily bay check and monthly technician visit</li>
              <li>Grid backup for cloudy days</li>
            </ul>
          </div>
        </div>
      </section>

      <Next id="connect">Driving an electric car instead?</Next>
    </>
  )
}
