import { useEffect, useState } from 'react'
import Icon from './Icons.jsx'

// How power moves through a VoltSun site over a day. Figures are an illustration.
export const times = [
  { id: 'morning', label: 'Morning', solar: 2.1, battery: 46, bikes: 1, flows: ['sun-pv', 'pv-home', 'pv-bat'], note: 'First light on the panels. The cleaning team starts before the glass gets hot.' },
  { id: 'day', label: 'Midday', solar: 5.0, battery: 88, bikes: 3, flows: ['sun-pv', 'pv-home', 'pv-bat', 'bat-bike'], note: 'Panels run the house and fill the station battery while bikes charge.' },
  { id: 'evening', label: 'Evening', solar: 0.6, battery: 71, bikes: 5, flows: ['sun-pv', 'bat-bike', 'bat-ev'], note: 'Riders plug in after work as the sun drops.' },
  { id: 'night', label: 'Night', solar: 0, battery: 34, bikes: 2, flows: ['bat-bike', 'bat-ev'], note: 'The station runs on its battery, with the grid as backup.' },
]

const nodes = [
  ['sun', 'sun', 'Sun', 12, 22],
  ['pv', 'install', 'Panels', 50, 22],
  ['home', 'home', 'Home', 88, 22],
  ['bat', 'battery', 'Battery', 50, 78],
  ['bike', 'bike', 'E-bikes', 12, 78],
  ['ev', 'car', 'EVs', 88, 78],
]
const lines = { 'sun-pv': [12, 22, 50, 22], 'pv-home': [50, 22, 88, 22], 'pv-bat': [50, 22, 50, 78], 'bat-bike': [50, 78, 12, 78], 'bat-ev': [50, 78, 88, 78] }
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
            <span><Icon name={id === 'sun' && t.solar === 0 ? 'moon' : icon} size={26} /></span>
            <small>{id === 'sun' && t.solar === 0 ? 'Night' : label}</small>
          </span>
        ))}
      </div>

      <dl className="flow-stats">
        <div><dt>Solar now</dt><dd>{t.solar.toFixed(1)} <small>kW</small></dd></div>
        <div><dt>Battery</dt><dd>{t.battery}<small>%</small></dd><i style={{ '--w': `${t.battery}%` }} /></div>
        <div><dt>Bikes charging</dt><dd>{t.bikes} <small>of 5</small></dd></div>
      </dl>
      <p className="flow-note" aria-live="polite">{t.note} <span>Illustration, not live data.</span></p>
    </div>
  )
}
