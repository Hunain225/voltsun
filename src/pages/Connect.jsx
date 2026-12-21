import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Next, ServiceHead } from '../components/Bits.jsx'
import { rs, sampleStations } from '../data.js'

export default function Connect() {
  const [plug, setPlug] = useState('All')
  const [picked, setPicked] = useState('A')
  const [kwh, setKwh] = useState(30)
  const list = sampleStations.filter((s) => plug === 'All' || s.plug === plug)
  const st = list.find((s) => s.id === picked) ?? list[0]
  const mins = Math.round((kwh / st.kw) * 60)
  const time = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`

  return (
    <>
      <ServiceHead id="connect" title="Find a charge, call for one, or get your EV fixed">
        One place for EV drivers to reach charging stations, mobile charging partners
        and technicians trained on electric vehicles.
      </ServiceHead>

      <section className="band">
        <div className="wrap">
          <h2>Find a station and estimate the cost</h2>
          <p className="intro">
            These are sample listings that show how the directory will work. Real stations
            appear once operators join.
          </p>
          <div className="split">
            <div>
              <div className="seg" role="group" aria-label="Connector type">
                {['All', 'CCS2', 'Type 2', 'GB/T'].map((p) => (
                  <button key={p} aria-pressed={plug === p} onClick={() => setPlug(p)}>{p}</button>
                ))}
              </div>
              <fieldset className="stations">
                <legend className="vh">Stations</legend>
                {list.map((s) => (
                  <label key={s.id} className={st.id === s.id ? 'on' : ''}>
                    <input type="radio" name="st" checked={st.id === s.id} onChange={() => setPicked(s.id)} />
                    <span className="st-name">Sample station {s.id}<small>{s.place}</small></span>
                    <span>{s.plug}<small>{s.kw} kW</small></span>
                    <span>{rs(s.rate)}<small>per kWh</small></span>
                    <span className={s.status === 'Free' ? 'free' : 'busy'}>{s.status}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            <div className="result" aria-live="polite">
              <label className="range">
                <span>Energy you need <output>{kwh} kWh</output></span>
                <input type="range" min="5" max="80" step="5" value={kwh} onChange={(e) => setKwh(+e.target.value)} />
              </label>
              <p className="big">{rs(kwh * st.rate)}</p>
              <p>At sample station {st.id}, about {time} at full power. Most cars slow down near a full battery, so allow extra time.</p>
              <Link className="btn" to={`/book?service=connect&type=station&kwh=${kwh}&plug=${encodeURIComponent(st.plug)}`}>Request a slot</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>Stuck without a charge?</h2>
            <p>
              Send your location, car model and connector. We pass the request to a partner
              who confirms compatibility and an arrival time before setting out.
            </p>
            <p>Coverage depends on which partners are near you.</p>
            <Link className="btn" to="/book?service=connect&type=mobile">Request mobile charging</Link>
          </div>
          <div>
            <h2>Something wrong with the car?</h2>
            <p>
              Describe the fault and we match you with a trained technician for diagnostics,
              battery management, motor and controller, or charging problems.
            </p>
            <p>High-voltage work only goes to qualified people.</p>
            <Link className="btn" to="/book?service=connect&type=technician">Find a technician</Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>For station owners and workshops</h2>
          <dl className="who">
            <div><dt>Charging stations</dt><dd>Keep your rates, hours and availability up to date, and take booking requests.</dd></div>
            <div><dt>Mobile charging partners</dt><dd>Get requests near you and confirm the ones you can reach.</dd></div>
            <div><dt>Technicians</dt><dd>Show your training, set your service area and manage appointments.</dd></div>
          </dl>
          <p><Link to="/book?service=connect&type=partner">Join as a partner</Link></p>
        </div>
      </section>

      <Next id="install">Charge at home from your own roof.</Next>
    </>
  )
}
