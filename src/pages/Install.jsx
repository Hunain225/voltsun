import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { fiveKw, rs, solarSystems, turbines } from '../data.js'

const windChecks = [
  'The wind has been measured at my site, and it is strong enough',
  'There are no tall buildings or trees blocking it',
  'There is room for a tower with a safe foundation',
  'I can get permission for the structure',
]

const sum = (col) => fiveKw.reduce((t, r) => t + (r[col] ?? 0), 0)

export default function Install() {
  const [size, setSize] = useState('5')
  const [wind, setWind] = useState([false, false, false, false])
  const s = solarSystems.find((x) => x.id === size)
  const yes = wind.filter(Boolean).length

  return (
    <>
      <ServiceHead id="install" title="Solar and wind systems, fitted properly the first time">
        We survey your site, design the system, quote in writing, fit it and test it
        before we hand it over.
      </ServiceHead>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>What would a system cost?</h2>
            <p className="intro">Pick a size to see the market price in November 2026.</p>
            <fieldset className="opts">
              <legend className="vh">System size</legend>
              {solarSystems.map((o) => (
                <label key={o.id} className={size === o.id ? 'on' : ''}>
                  <input type="radio" name="size" checked={size === o.id} onChange={() => setSize(o.id)} />
                  <span>{o.label}</span><small>{o.type}</small>
                </label>
              ))}
            </fieldset>
          </div>
          <div className="result" aria-live="polite">
            <p>{s.type}, {s.label}</p>
            <p className="big">{s.about ? `About ${rs(s.about)}` : `${rs(s.low)} to ${s.high.toLocaleString('en-US')}`}</p>
            <p>
              A market estimate from Mastoor Energy, November 2026. It is not our quotation.
              Your price depends on the roof, cable length and brand.
            </p>
            <Link className="btn" to={`/book?service=install&size=${size}`}>Ask for a site survey</Link>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Where the money goes in a 5 kW system</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Part</th><th scope="col" className="n">On-grid (Rs)</th><th scope="col" className="n">Hybrid with battery (Rs)</th></tr></thead>
              <tbody>
                {fiveKw.map(([n, a, b]) => (
                  <tr key={n}><th scope="row">{n}</th><td className="n">{a ? a.toLocaleString('en-US') : 'Not needed'}</td><td className="n">{b.toLocaleString('en-US')}</td></tr>
                ))}
              </tbody>
              <tfoot><tr><th scope="row">Total, about</th><td className="n">{sum(1).toLocaleString('en-US')}</td><td className="n">{sum(2).toLocaleString('en-US')}</td></tr></tfoot>
            </table>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>From first call to first unit</h2>
          <Steps items={[
            ['Tell us your load', 'Share your bill and the appliances you run.'],
            ['Site survey', 'We check roof area, shade, structure and earthing.'],
            ['Written quotation', 'Brands, warranty, exclusions and payment stages, all listed.'],
            ['Fit and wire', 'Qualified people handle mounting, protection and earthing.'],
            ['Test and hand over', 'You get test records, manuals and a care schedule.'],
          ]} />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>Is a small wind turbine right for you?</h2>
            <p className="intro">
              Often it is not. A Pakistan Meteorological Department study put Karachi’s
              average wind near 4.2 m/s at 50 metres, which is below marginal for power.
              Tick what is true for your site.
            </p>
            <fieldset className="checks">
              <legend className="vh">Wind site check</legend>
              {windChecks.map((c, i) => (
                <label key={c}>
                  <input type="checkbox" checked={wind[i]} onChange={() => setWind(wind.map((v, j) => (j === i ? !v : v)))} />
                  {c}
                </label>
              ))}
            </fieldset>
            <div className="verdict" aria-live="polite">
              {yes === 4
                ? <p><strong>Worth a full assessment.</strong> We would check the measurements against the turbine’s power curve before quoting.</p>
                : wind[0]
                  ? <p><strong>Not yet.</strong> {4 - yes} more {4 - yes === 1 ? 'point needs' : 'points need'} an answer before a turbine is safe to plan.</p>
                  : <p><strong>Start with solar.</strong> Without measured wind, we would not sell you a turbine.</p>}
              {yes === 4 && <Link to="/book?service=install&size=wind">Book a wind assessment</Link>}
            </div>
          </div>
          <div>
            <div className="table-wrap">
              <table>
                <caption>Turbine price only</caption>
                <thead><tr><th scope="col">Size</th><th scope="col" className="n">Price (Rs)</th></tr></thead>
                <tbody>{turbines.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td className="n">{b}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="src">
              WindTurbine.pk, 22 July 2026. Tower, foundation, battery, inverter and
              labour are extra. We also inspect and maintain turbines after installation.
            </p>
          </div>
        </div>
      </section>

      <Next id="care">Already have panels? Keep them producing.</Next>
    </>
  )
}
