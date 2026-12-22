import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { BaySim } from '../components/Toys.jsx'
import { SolarBay } from '../components/Scenes.jsx'

export default function Charge() {
  return (
    <>
      <ServiceHead id="charge" title={<>Charge your <span className="keep">e-bike</span> on sunlight for Rs 150</>}>
        A public station with five metered bays. Solar panels fill a battery, so
        charging continues through load-shedding.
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
          <h2>Run the station for a day</h2>
          <p className="intro">Five bays, Rs 150 a charge. Can you cover the day’s costs?</p>
          <BaySim />
          <p className="src block-note">Charging is sped up here. Break-even is 7 paid charges a day, before setup cost.</p>
        </div>
      </section>

      <section className="band band-mist">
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

      <section className="band">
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

      <section className="band band-mist">
        <div className="wrap narrow">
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

      <Next to="/charge/idea" label="Read the idea">Why e-bike riders need a station like this</Next>
    </>
  )
}
