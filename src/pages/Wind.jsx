import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, PageHead, Steps } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { WindToy } from '../components/Toys.jsx'
import { turbines } from '../data.js'

const windChecks = [
  'The wind has been measured at my site, and it is strong enough',
  'There are no tall buildings or trees blocking it',
  'There is room for a tower with a safe foundation',
  'I can get permission for the structure',
]

export default function Wind() {
  const [wind, setWind] = useState([false, false, false, false])
  const yes = wind.filter(Boolean).length

  return (
    <>
      <PageHead
        id="install"
        title="Wind power, only where it works"
        lead="We sell a turbine after a site assessment, never before. Often the honest answer is to choose solar."
        photo="wind-blades"
        alt="A small wind turbine against a clear blue sky"
      />

      <section className="band">
        <div className="wrap">
          <h2>What would your wind give you?</h2>
          <p className="intro">
            A Pakistan Meteorological Department study put Karachi’s average near 4.2 m/s at
            50 metres, which is below marginal for power. Move the slider and watch.
          </p>
          <WindToy />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>Check your site</h2>
            <fieldset className="checks">
              <legend>Tick what is true</legend>
              {windChecks.map((c, i) => (
                <label key={c}>
                  <input type="checkbox" checked={wind[i]} onChange={() => setWind(wind.map((v, j) => (j === i ? !v : v)))} />
                  {c}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="result" aria-live="polite">
            <div className="meter"><i style={{ width: `${yes * 25}%` }} /></div>
            <p className="big">{yes === 4 ? 'Worth assessing' : wind[0] ? 'Not yet' : 'Start with solar'}</p>
            <p>
              {yes === 4
                ? 'We would check the measurements against the turbine’s power curve before quoting.'
                : wind[0]
                  ? `${4 - yes} more ${4 - yes === 1 ? 'point needs' : 'points need'} an answer before a turbine is safe to plan.`
                  : 'Without measured wind, we would not sell you a turbine.'}
            </p>
            <Link className="btn" to={yes === 4 ? '/book?service=install&size=wind' : '/install'}>
              {yes === 4 ? 'Book a wind assessment' : 'Look at solar'}
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>Turbine prices</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">Size</th><th scope="col" className="n">Turbine only (Rs)</th></tr></thead>
                <tbody>{turbines.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td className="n">{b}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="src">WindTurbine.pk, 22 July 2026.</p>
          </div>
          <div>
            <h2>What else a 1 kW system needs</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th scope="col">Part</th><th scope="col" className="n">Cost (Rs)</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Rooftop mounting</th><td className="n">50,000 to 100,000+</td></tr>
                  <tr><th scope="row">Or a ground tower and foundation</th><td className="n">100,000 to 200,000+</td></tr>
                  <tr><th scope="row">Inverter, battery, cabling</th><td className="n">Quoted per site</td></tr>
                  <tr><th scope="row">Engineering and lifting</th><td className="n">Quoted per site</td></tr>
                </tbody>
              </table>
            </div>
            <p className="src">We do not give a fixed total until the site survey and engineering review are done.</p>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>If the site passes</h2>
          <Steps items={[
            ['Assess the wind', 'Direction, obstacles, turbulence and tower height.'],
            ['Review the structure', 'Tower, foundation, roof loading and access.'],
            ['Choose the turbine', 'By its power curve and your measured wind.'],
            ['Get approvals', 'Site and grid permissions where they apply.'],
            ['Build and test', 'Trained people install, test and train you.'],
          ]} />
        </div>
      </section>

      <section className="band">
        <div className="wrap with-photo">
          <div>
            <h2>Care after installation</h2>
            <ul className="plain">
              <li>Blades checked for cracks, erosion and damage</li>
              <li>Rotor, hub, bolts and bearings checked for looseness</li>
              <li>Tower and foundation checked for rust and movement</li>
              <li>Controller, inverter, cables and earthing reviewed</li>
              <li>Unusual noise, vibration or heat recorded</li>
            </ul>
            <p>Only trained specialists climb towers or work on the rotor.</p>
          </div>
          <Photo n="wind-climb" alt="A technician working at the top of a wind turbine tower" />
        </div>
      </section>

      <Next to="/book?service=install&size=wind" label="Book a wind assessment">Want us to check your site?</Next>
    </>
  )
}
