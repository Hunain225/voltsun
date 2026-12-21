import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { rs, sampleStations, station } from '../data.js'
import { calm } from './Media.jsx'

export function Range({ label, value, onChange, min, max, step = 1, show = value }) {
  return (
    <label className="range">
      <span>{label} <output>{show}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

/* ---- Care: wipe the dust off real panels ---- */

const COLS = 26
const ROWS = 14

export function WipePanel() {
  const canvas = useRef(null)
  const cells = useRef(new Set())
  const last = useRef(null)
  const sweep = useRef(0)
  const [clean, setClean] = useState(0)

  const dust = useCallback(() => {
    cancelAnimationFrame(sweep.current)
    const c = canvas.current
    const g = c.getContext('2d')
    c.width = 960
    c.height = 520
    g.fillStyle = 'rgba(164, 141, 106, .8)'
    g.fillRect(0, 0, 960, 520)
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = i % 3 ? 'rgba(120, 99, 70, .28)' : 'rgba(214, 196, 164, .4)'
      const r = 1 + Math.random() * 5
      g.beginPath()
      g.arc(Math.random() * 960, Math.random() * 520, r, 0, 7)
      g.fill()
    }
    cells.current = new Set()
    last.current = null
    setClean(0)
  }, [])

  useEffect(() => {
    dust()
    return () => cancelAnimationFrame(sweep.current)
  }, [dust])

  const wipe = (x, y) => {
    const c = canvas.current
    const g = c.getContext('2d')
    const from = last.current ?? [x, y]
    g.globalCompositeOperation = 'destination-out'
    g.lineWidth = 120
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(...from)
    g.lineTo(x + 0.1, y)
    g.stroke()
    g.globalCompositeOperation = 'source-over'
    const steps = Math.ceil(Math.hypot(x - from[0], y - from[1]) / 30) + 1
    for (let s = 0; s <= steps; s++) {
      const px = from[0] + ((x - from[0]) * s) / steps
      const py = from[1] + ((y - from[1]) * s) / steps
      for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
          if (Math.hypot(((i + 0.5) * 960) / COLS - px, ((j + 0.5) * 520) / ROWS - py) < 62) cells.current.add(i * ROWS + j)
        }
      }
    }
    last.current = [x, y]
    const k = cells.current.size / (COLS * ROWS)
    if (k > 0.94) {
      g.clearRect(0, 0, 960, 520)
      setClean(1)
    } else setClean(k)
  }

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 960, ((e.clientY - r.top) / r.height) * 520]
  }

  const auto = () => {
    cancelAnimationFrame(sweep.current)
    if (calm()) {
      canvas.current.getContext('2d').clearRect(0, 0, 960, 520)
      return setClean(1)
    }
    last.current = null
    let t = 0
    const run = () => {
      const row = Math.floor(t / 22)
      const k = (t % 22) / 21
      if (row > 5) return
      wipe(960 * (row % 2 ? 1 - k : k), 45 + row * 88)
      t++
      sweep.current = requestAnimationFrame(run)
    }
    run()
  }

  const output = Math.round(60 + 40 * clean)
  return (
    <div className="wipe">
      <div className="wipe-stage">
        <img src="/photos/care-array.webp" alt="Rows of solar panels on a flat roof" width="1280" height="960" />
        <canvas
          ref={canvas}
          aria-hidden="true"
          onPointerDown={(e) => { last.current = null; wipe(...at(e)) }}
          onPointerMove={(e) => (e.pointerType === 'mouse' || e.pressure > 0) && wipe(...at(e))}
          onPointerLeave={() => { last.current = null }}
        />
        {clean === 0 && <p className="wipe-hint">Wipe the dust off</p>}
      </div>
      <div className="wipe-side" aria-live="off">
        <p>Output of this array</p>
        <p className="big">{output}%</p>
        <div className="meter"><i style={{ width: `${output}%` }} /></div>
        <p>{clean === 1 ? 'Back to full output. That is what one visit does.' : 'Heavy dust can take 40% of your units. Move your mouse or finger across the panels.'}</p>
        <div className="actions">
          {clean === 1
            ? <button type="button" className="btn btn-ghost" onClick={dust}>Make it dusty again</button>
            : <button type="button" className="btn" onClick={auto}>Clean it for me</button>}
        </div>
      </div>
    </div>
  )
}

/* ---- Install: panels appear on the roof as the size changes ---- */

export function Roof({ kw, battery }) {
  const n = Math.ceil((kw * 1000) / 585)
  return (
    <figure className="roof">
      <svg viewBox="0 0 480 300" role="img" aria-label={`A roof seen from above with about ${n} panels${battery ? ' and a battery' : ''}`}>
        <rect x="6" y="6" width="468" height="288" rx="6" className="roof-edge" />
        <rect x="20" y="20" width="440" height="260" className="roof-top" />
        <circle cx="428" cy="58" r="22" className="tank" />
        <circle cx="428" cy="58" r="9" fill="#8cc4ee" />
        {[...Array(18)].map((_, i) => (
          <g key={i} transform={`translate(${36 + (i % 6) * 58} ${34 + Math.floor(i / 6) * 80})`}>
            <rect width="50" height="70" rx="2" className="slot-ghost" />
            <g className={`placed ${i < n ? 'yes' : ''}`} style={{ transitionDelay: `${i * 35}ms` }}>
              <rect width="50" height="70" rx="2" className="pv" />
              <path d="M16.700 0V70M33.300 0V70M0 17.500H50M0 35H50M0 52.500H50" className="pv-line" />
            </g>
          </g>
        ))}
        <g className={`placed ${battery ? 'yes' : ''}`}>
          <rect x="404" y="196" width="46" height="66" rx="5" className="cabinet" />
          <path d="M430 206L417 230H426L423 250L438 224H429Z" className="bolt" />
        </g>
      </svg>
      <figcaption>About {n} panels of 585 W{battery ? ', plus a battery' : ''}</figcaption>
    </figure>
  )
}

/* ---- Wind: speed against output ---- */

export function WindToy() {
  const [v, setV] = useState(4.2)
  const rotor = useRef(null)
  const spin = useRef(null)

  useEffect(() => {
    if (calm()) return
    spin.current = rotor.current.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 12000, iterations: Infinity })
    return () => spin.current.cancel()
  }, [])
  useEffect(() => {
    if (spin.current) spin.current.playbackRate = v < 3 ? 0.4 : v
  }, [v])

  const out = v < 3 ? 0 : Math.min(100, (v / 12) ** 3 * 100)
  return (
    <div className="windtoy">
      <svg viewBox="0 0 300 320" aria-hidden="true">
        <path d="M150 320V130" className="mast" strokeWidth="9" />
        <g transform="translate(150 130)">
          <g ref={rotor} className="toy-rotor">
            {[0, 120, 240].map((a) => <path key={a} d="M0 0L-10 -50L-2 -112L7 -46Z" transform={`rotate(${a})`} />)}
          </g>
          <circle r="11" className="hub" />
        </g>
      </svg>
      <div>
        <Range label="Average wind speed" value={v} onChange={setV} min={2} max={12} step={0.1} show={`${v.toFixed(1)} m/s`} />
        <button type="button" className="chip" onClick={() => setV(4.2)}>Set to Karachi, 4.2 m/s</button>
        <p className="big" aria-live="polite">{out < 1 ? 'Almost nothing' : `About ${Math.round(out)}%`}</p>
        <p>of what the turbine is rated for. Power follows the cube of wind speed, so half the wind gives one eighth of the power.</p>
        <p className="src">A simple estimate for a small turbine that reaches its rating at 12 m/s and starts turning near 3 m/s. A real quote uses the maker’s power curve.</p>
      </div>
    </div>
  )
}

/* ---- Charge: run the five bays for a day ---- */

export function BaySim() {
  const [bays, setBays] = useState(() => Array(station.bays).fill(0)) // 0 free, 1-99 charging, 100 full
  const [paid, setPaid] = useState(0)
  const busy = bays.some((b) => b > 0 && b < 100)
  const need = Math.ceil(station.monthlyCost / (station.price * station.days))

  useEffect(() => {
    if (!busy) return
    const id = setInterval(() => setBays((b) => b.map((x) => (x > 0 && x < 100 ? Math.min(100, x + 3) : x))), 90)
    return () => clearInterval(id)
  }, [busy])

  const tap = (i) => {
    if (bays[i] === 0) setBays(bays.map((b, j) => (j === i ? 1 : b)))
    if (bays[i] === 100) {
      setBays(bays.map((b, j) => (j === i ? 0 : b)))
      setPaid(paid + 1)
    }
  }

  return (
    <div className="sim">
      <div className="sim-bays">
        {bays.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            className={b === 0 ? 'free-bay' : b === 100 ? 'full-bay' : 'busy-bay'}
            aria-label={`Bay ${i + 1}: ${b === 0 ? 'free, plug in a bike' : b === 100 ? 'charged, collect Rs 150' : 'charging'}`}
          >
            <svg viewBox="-20 312 92 70" aria-hidden="true">
              <g className="bike">
                <circle cx="0" cy="363" r="14" /><circle cx="50" cy="363" r="14" />
                <path d="M0 363L14 340H38L50 363M38 340L43 322H34" /><path d="M2 336H24" strokeWidth="7" />
                <rect x="14" y="342" width="22" height="13" rx="3" className="bike-pack" />
              </g>
            </svg>
            <span className="bay-bar"><i style={{ width: `${b}%` }} /></span>
            <span>{b === 0 ? 'Plug in' : b === 100 ? 'Collect' : `${b}%`}</span>
          </button>
        ))}
      </div>
      <div className="sim-till">
        <p>Earned today <strong>{rs(paid * station.price)}</strong></p>
        <p>
          {paid === 0
            ? 'Tap a bay to plug in a bike, then collect it when it is full.'
            : paid < need
              ? `${paid} paid ${paid === 1 ? 'charge' : 'charges'}. ${need - paid} more to cover the day’s costs.`
              : `${paid} paid charges. The station has covered its running costs for the day.`}
        </p>
        <div className="meter"><i style={{ width: `${Math.min(100, (paid / need) * 100)}%` }} /></div>
      </div>
    </div>
  )
}

/* ---- Connect: sample map ---- */

const pins = { A: [120, 118], B: [505, 70], C: [300, 168], D: [178, 268], E: [430, 250] }

export function StationMap({ list, picked, onPick }) {
  return (
    <div className="map">
      <svg viewBox="0 0 600 340" aria-hidden="true">
        <rect width="600" height="340" className="map-land" />
        <path d="M0 300C120 280 180 330 300 318S520 300 600 330V340H0Z" className="map-sea" />
        <path d="M430 0L520 0L560 120L470 150Z M40 180L110 170L120 230L50 240Z" className="map-park" />
        <path d="M0 90L600 40M0 210L600 150M80 0L170 340M280 0L320 340M480 0L410 340M0 290L600 230" className="map-road" />
        <path d="M0 150C160 160 240 100 360 120S520 190 600 110" className="map-main" />
      </svg>
      {sampleStations.map((s) => {
        const shown = list.includes(s)
        return (
          <button
            key={s.id}
            type="button"
            tabIndex={shown ? 0 : -1}
            aria-hidden={!shown}
            className={`map-pin ${picked === s.id ? 'on' : ''} ${shown ? '' : 'gone'} ${s.status === 'Busy' ? 'is-busy' : ''}`}
            style={{ left: `${pins[s.id][0] / 6}%`, top: `${pins[s.id][1] / 3.4}%` }}
            onClick={() => onPick(s.id)}
            aria-label={`Sample station ${s.id}, ${s.plug}, ${s.status.toLowerCase()}`}
            aria-pressed={picked === s.id}
          >
            {s.id}
          </button>
        )
      })}
    </div>
  )
}

/* ---- Connect: what happens after a mobile charging request ---- */

const rescue = [
  ['Ready', 'The driver is stopped with a low battery and no station nearby.'],
  ['Request sent', 'EV Connect takes the location, car model and connector.'],
  ['Partner matched', 'A partner checks that its equipment suits the car.'],
  ['On the way', 'The driver sees an estimated arrival time.'],
  ['Charging', 'The partner confirms the spot is safe, then charges the car.'],
  ['Done', 'The driver confirms, pays and leaves feedback.'],
]

export function RescueDemo() {
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)

  useEffect(() => {
    if (!auto) return
    if (step === rescue.length - 1) return setAuto(false)
    const id = setTimeout(() => setStep(step + 1), 1900)
    return () => clearTimeout(id)
  }, [auto, step])

  return (
    <div className="rescue">
      <div className={`rescue-road s${step}`} aria-hidden="true">
        <svg className="van" viewBox="0 0 120 70">
          <path d="M6 58V16C6 12 8 10 12 10H74V58Z" fill="var(--sun)" />
          <path d="M74 24H94C98 24 100 26 102 29L112 44V58H74Z" fill="#ffd96b" />
          <path d="M82 30H94L102 44H82Z" fill="#dff0fd" />
          <path d="M44 16L30 38H40L36 54L54 30H43Z" fill="var(--ink)" />
          <circle cx="30" cy="58" r="10" className="tyre" /><circle cx="92" cy="58" r="10" className="tyre" />
        </svg>
        <svg className="stuck" viewBox="115 285 205 100">
          <path d="M124 364V340C124 332 132 328 150 326L176 300C180 296 186 294 194 294H238C248 294 254 297 260 303L280 326C304 329 312 336 312 346V364Z" className="car" />
          <path d="M170 324L187 306C189 304 192 303 195 303H212V324ZM220 303H237C243 303 247 305 251 309L264 324H220Z" fill="#dff0fd" />
          <circle cx="162" cy="364" r="16" className="tyre" /><circle cx="274" cy="364" r="16" className="tyre" />
        </svg>
        <span className="battery"><i /></span>
      </div>
      <ol className="rescue-steps">
        {rescue.map(([t], i) => (
          <li key={t} className={i <= step ? 'past' : ''}>
            <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => { setAuto(false); setStep(i) }}>{t}</button>
          </li>
        ))}
      </ol>
      <p aria-live="polite">{rescue[step][1]}</p>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={() => { setStep(step === rescue.length - 1 ? 0 : step); setAuto(!auto) }}>
          {auto ? 'Pause' : step === rescue.length - 1 ? 'Play again' : 'Play the steps'}
        </button>
        <Link className="btn" to="/book?service=connect&type=mobile">Request mobile charging</Link>
      </div>
    </div>
  )
}

/* ---- Break-even calculators used on the feasibility pages ---- */

export function BreakEven({ label, unit, fixed, per, min, max, start, note }) {
  const [n, setN] = useState(start)
  const left = n * per - fixed
  const need = Math.ceil(fixed / per)
  return (
    <div className="split">
      <div>
        <Range label={label} value={n} onChange={setN} min={min} max={max} />
        <p>Costs are covered at {need} {unit}.</p>
        <p className="src">{note}</p>
      </div>
      <div className="result" aria-live="polite">
        <p>{left >= 0 ? 'Left over each month' : 'Short each month'}</p>
        <p className="big">{rs(Math.abs(left))}</p>
        <div className="meter"><i style={{ width: `${Math.min(100, (n / need) * 100)}%` }} /></div>
        <p>{rs(n * per)} coming in against {rs(fixed)} in monthly costs.</p>
      </div>
    </div>
  )
}

export function JobMix() {
  const [solar, setSolar] = useState(6)
  const [wind, setWind] = useState(1)
  const [visits, setVisits] = useState(40)
  const total = solar * 55000 + wind * 90000 + visits * 5850
  const left = total - 650000
  return (
    <div className="split">
      <div>
        <Range label="Solar installations" value={solar} onChange={setSolar} min={0} max={12} />
        <Range label="Wind installations" value={wind} onChange={setWind} min={0} max={4} />
        <Range label="Maintenance jobs" value={visits} onChange={setVisits} min={0} max={100} />
      </div>
      <div className="result" aria-live="polite">
        <p>{left >= 0 ? 'Above fixed costs by' : 'Below fixed costs by'}</p>
        <p className="big">{rs(Math.abs(left))}</p>
        <div className="meter"><i style={{ width: `${Math.min(100, (total / 650000) * 100)}%` }} /></div>
        <p>
          These jobs contribute {rs(total)} in the month. Fixed costs are Rs 650,000. Each
          solar job adds about Rs 55,000, each wind job Rs 90,000 and each maintenance job Rs 5,850.
        </p>
      </div>
    </div>
  )
}

export function MarketSize() {
  const [evs, setEvs] = useState(75000)
  const [spend, setSpend] = useState(63000)
  const tam = evs * spend
  const rows = [
    ['Whole market', tam, 'Every EV in three cities'],
    ['Reachable', tam * 0.5, 'An assumed half of that'],
    ['Our first target', tam * 0.5 * 0.084, 'About 8.4% of the reachable part'],
  ]
  const top = 120000 * 100000 // the largest value both sliders allow
  const bn = (n) => (n >= 1e9 ? `Rs ${(n / 1e9).toFixed(2)} billion` : `Rs ${(n / 1e6).toFixed(1)} million`)
  return (
    <div className="split">
      <div>
        <Range label="Electric vehicles" value={evs} onChange={setEvs} min={10000} max={120000} step={1000} show={evs.toLocaleString('en-US')} />
        <Range label="Charging spend per vehicle, per year" value={spend} onChange={setSpend} min={20000} max={100000} step={1000} show={rs(spend)} />
        <p className="src">
          The proposal starts from 75,000 vehicles and Rs 63,000. Both are planning
          assumptions, not verified statistics, so move them and see what changes.
        </p>
      </div>
      <dl className="market" aria-live="polite">
        {rows.map(([n, v, d]) => (
          <div key={n}>
            <dt>{n}</dt>
            <dd><i style={{ width: `${Math.max(0.6, (v / top) * 100)}%` }} /><b>{bn(v)}</b><small>{d}</small></dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
