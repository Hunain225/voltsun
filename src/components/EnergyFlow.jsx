import { useEffect, useState } from 'react'
import Icon from './Icons.jsx'

// How power moves through a VoltSun site over a day: sun by day, wind and the battery by
// night, so the home has power around the clock. Figures are an illustration.
export const times = [
  { id: 'morning', label: 'Morning', solar: 2.1, wind: 0.8, battery: 46, bikes: 1, flows: ['sun-pv', 'pv-home', 'pv-bat', 'wind-home'], note: 'First light on the panels and a morning breeze on the turbine. The cleaning team starts before the glass gets hot.' },
  { id: 'day', label: 'Midday', solar: 5.0, wind: 0.4, battery: 88, bikes: 3, flows: ['sun-pv', 'pv-home', 'pv-bat', 'bat-bike'], note: 'Panels run the home and fill the battery while bikes charge.' },
  { id: 'evening', label: 'Evening', solar: 0.6, wind: 1.6, battery: 71, bikes: 5, flows: ['sun-pv', 'wind-home', 'wind-bat', 'bat-bike', 'bat-ev'], note: 'The sun drops and the sea breeze picks up. Wind and the battery carry the home and the riders.' },
  { id: 'night', label: 'Night', solar: 0, wind: 2.2, battery: 54, bikes: 2, flows: ['wind-home', 'wind-bat', 'bat-home', 'bat-bike', 'bat-ev'], note: 'No sun, but the turbine keeps turning. Wind and the battery keep homes and businesses powered all night.' },
]

const nodes = [
  ['sun', 'sun', 'Sun', 10, 20],
  ['pv', 'install', 'Panels', 36, 20],
  ['home', 'home', 'Home', 64, 20],
  ['wind', 'wind', 'Wind', 90, 20],
  ['bike', 'bike', 'E-bikes', 14, 80],
  ['bat', 'battery', 'Battery', 50, 80],
  ['ev', 'car', 'EVs', 86, 80],
]
const at = Object.fromEntries(nodes.map(([id, , , x, y]) => [id, [x, y]]))
const lines = Object.fromEntries(['sun-pv', 'pv-home', 'wind-home', 'pv-bat', 'wind-bat', 'bat-home', 'bat-bike', 'bat-ev'].map((id) => {
  const [a, b] = id.split('-')
  return [id, [...at[a], ...at[b]]]
}))

// A small turbine whose blades turn faster with more wind
function Turbine({ wind }) {
  const speed = wind >= 2 ? 'fast' : wind >= 1 ? 'mid' : 'slow'
  return (
    <svg className="icon turbine" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 9.5L11 21.5h2zM8.5 21.5h7" />
      <g className={`blades is-${speed}`}>
        <path d="M12 8V2M12 8l5.2 3M12 8l-5.2 3" />
        <circle cx="12" cy="8" r="1.4" fill="currentColor" />
      </g>
    </svg>
  )
}
const lit = (flows, id) => flows.some((f) => f.split('-').includes(id))

export default function EnergyFlow({ time, setTime }) {
  const [auto, setAuto] = useState(true)
  const t = times.find((x) => x.id === time)

  // Moves through the day by itself until someone picks a time
  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const i = setInterval(() => setTime((cur) => times[(times.findIndex((x) => x.id === cur) + 1) % times.length].id), 5000)
    return () => clearInterval(i)
  }, [auto, setTime])

  return (
    <div className="flow-card">
      <div className="flow-top">
        <span className="flow-live"><i />Energy through the day</span>
        <div className="flow-times" role="group" aria-label="Time of day">
          {times.map((x) => <button key={x.id} type="button" aria-pressed={time === x.id} onClick={() => { setAuto(false); setTime(x.id) }}>{x.label}</button>)}
        </div>
      </div>

      <div className="flow-map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {Object.entries(lines).map(([id, [x1, y1, x2, y2]]) => (
            <g key={id} className={t.flows.includes(id) ? 'on' : ''}>
              <line className="flow-base" x1={x1} y1={y1} x2={x2} y2={y2} vectorEffect="non-scaling-stroke" />
              <line className="flow-run" x1={x1} y1={y1} x2={x2} y2={y2} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        {nodes.map(([id, icon, label, x, y]) => (
          <span key={id} className={`flow-node ${lit(t.flows, id) ? 'on' : ''} ${id === 'sun' && t.solar === 0 ? 'moon' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}>
            <span>{id === 'wind' ? <Turbine wind={t.wind} /> : <Icon name={id === 'sun' && t.solar === 0 ? 'moon' : icon} size={26} />}</span>
            <small>{id === 'sun' && t.solar === 0 ? 'Night' : label}</small>
          </span>
        ))}
      </div>

      <dl className="flow-stats">
        <div><dt>Solar now</dt><dd>{t.solar.toFixed(1)} <small>kW</small></dd></div>
        <div><dt>Wind now</dt><dd>{t.wind.toFixed(1)} <small>kW</small></dd></div>
        <div><dt>Battery</dt><dd>{t.battery}<small>%</small></dd><i style={{ '--w': `${t.battery}%` }} /></div>
        <div><dt>Bikes charging</dt><dd>{t.bikes} <small>of 5</small></dd></div>
      </dl>
      <p className="flow-note" aria-live="polite">{t.note} <span>Illustration, not live data.</span></p>
    </div>
  )
}
