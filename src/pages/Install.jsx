import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead, Steps } from '../components/Bits.jsx'
import { Photo } from '../components/Media.jsx'
import { Roof } from '../components/Toys.jsx'
import { SolarHome } from '../components/Scenes.jsx'
import { fiveKw, rs, solarSystems } from '../data.js'

const sum = (col) => fiveKw.reduce((t, r) => t + (r[col] ?? 0), 0)

export default function Install() {
  const [size, setSize] = useState('5')
  const s = solarSystems.find((x) => x.id === size)

  return (
    <>
      <ServiceHead id="install" title="Solar and wind systems, fitted properly the first time">
        We survey your site, design the system, quote in writing, fit it and test it
        before we hand it over.
      </ServiceHead>

      <section className="band band-mist">
        <div className="wrap">
          <h2>What solar changes in your home</h2>
          <p className="intro">Same house, same sun. Press the button to fit a system and see what changes.</p>
          <SolarHome />
          <p className="src block-note">The picture is a demonstration. Savings depend on your system size, your usage and your roof.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Build your roof</h2>
          <p className="intro">Pick a size. The roof fills up and the market price follows.</p>
          <div className="split">
            <div>
              <fieldset className="opts">
                <legend className="vh">System size</legend>
                {solarSystems.map((o) => (
                  <label key={o.id} className={size === o.id ? 'on' : ''}>
                    <input type="radio" name="size" checked={size === o.id} onChange={() => setSize(o.id)} />
                    <span>{o.label}</span><small>{o.type}</small>
                  </label>
                ))}
              </fieldset>
              <div className="result after" aria-live="polite">
                <p className="big">{s.about ? `About ${rs(s.about)}` : `${rs(s.low)} to ${s.high.toLocaleString('en-US')}`}</p>
                <p>
                  A market estimate from Mastoor Energy, November 2026. It is not our quotation.
                  Your price depends on the roof, cable length and brand.
                </p>
                <Link className="btn" to={`/install/book?size=${size}`}>Ask for a site survey</Link>
              </div>
            </div>
            <Roof kw={s.kw} battery={s.type === 'Hybrid'} />
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap with-photo flip">
          <div>
            <h2>People you can let onto your roof</h2>
            <p>
              Qualified people handle mounting, wiring, protection and earthing. Nobody
              untrained opens an electrical enclosure or works on a live circuit.
            </p>
            <ul className="plain">
              <li>A written quotation with brands, warranty and exclusions</li>
              <li>Approved designs and the manufacturer’s instructions</li>
              <li>Test records, manuals and warranties at handover</li>
            </ul>
          </div>
          <Photo n="wind-climb" alt="A technician in a safety harness working at the top of a small wind turbine" />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>From first call to first unit</h2>
          <Steps items={[
            ['Tell us your load', 'Share your bill and the appliances you run.'],
            ['Site survey', 'We check roof area, shade, structure and earthing.'],
            ['Written quotation', 'Brands, warranty, exclusions and payment stages, all listed.'],
            ['Fit and wire', 'Approved equipment, installed to the agreed design.'],
            ['Test and hand over', 'You get test records, manuals and a care schedule.'],
          ]} />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Where the money goes in a 5 kW system</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Part</th><th scope="col" className="n">On-grid (Rs)</th><th scope="col" className="n">With battery (Rs)</th></tr></thead>
              <tbody>
                {fiveKw.map(([n, a, b]) => (
                  <tr key={n}><th scope="row">{n}</th><td className="n">{a ? a.toLocaleString('en-US') : 'Not needed'}</td><td className="n">{b.toLocaleString('en-US')}</td></tr>
                ))}
              </tbody>
              <tfoot><tr><th scope="row">Total, about</th><td className="n">{sum(1).toLocaleString('en-US')}</td><td className="n">{sum(2).toLocaleString('en-US')}</td></tr></tfoot>
            </table>
          </div>
          <p className="src">Mastoor Energy market guide, 11 November 2026.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap with-photo">
          <div>
            <h2>Thinking about wind?</h2>
            <p>
              A small turbine works only on the right site, and most city roofs are not it.
              See how much power your wind could give before you spend anything.
            </p>
            <Link className="btn" to="/install/wind">Try the wind calculator</Link>
          </div>
          <Photo n="wind-blades" alt="A small wind turbine against a clear blue sky" />
        </div>
      </section>

      <Next to="/install/idea" label="Read the idea">How Umer’s plan grew from cleaning to four services</Next>
    </>
  )
}
