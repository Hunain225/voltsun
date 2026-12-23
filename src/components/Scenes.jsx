import { useState } from 'react'
import { rs, station } from '../data.js'

// Drawn scenes for each service. Each one has a "before" and an "after" state, and the
// demo on the service page flips between them. The same drawings stand in for photos
// where we have no suitable picture (see `arts` at the bottom).

const sky = (id, a = '#cddff4', b = '#eef3fa') => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
)
const glass = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b4fae" /><stop offset="1" stopColor="#14275e" /></linearGradient>
)

function Sun({ x, y }) {
  return (
    <g className="sun">
      <g className="rays" stroke="#f5b210" strokeWidth="5" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const r = (a * Math.PI) / 180
          return <line key={a} x1={x + Math.cos(r) * 54} y1={y + Math.sin(r) * 54} x2={x + Math.cos(r) * 70} y2={y + Math.sin(r) * 70} />
        })}
      </g>
      <circle cx={x} cy={y} r="40" fill="#f5b210" />
    </g>
  )
}

// A battery gauge: a pill with a bar that fills when the scene is "on"
function Gauge({ x, y, w = 70 }) {
  return (
    <g className="gauge" transform={`translate(${x} ${y})`}>
      <rect width={w} height="26" rx="7" fill="#fff" stroke="#1f2937" strokeWidth="3" />
      <rect x={w} y="8" width="5" height="10" rx="2" fill="#1f2937" />
      <rect className="gauge-fill" x="5" y="5" width={w - 10} height="16" rx="4" />
    </g>
  )
}

/* ---- Care: pigeons under the panels ---- */

function Pigeon({ x, y, s = 1, flip, fx = 0, d = 0 }) {
  return (
    <g className="bird" style={{ '--fx': `${fx}px`, transitionDelay: `${d}s` }}>
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <path d="M-30 2 L-54 -4 L-50 12 Z" fill="#6b7383" />
        <ellipse cx="0" cy="0" rx="34" ry="20" fill="#a3abb9" />
        <path d="M-14 -6 Q4 -18 22 -6 Q4 6 -16 4 Z" fill="#7f8898" />
        <path d="M-12 -2 h22 M-8 3 h18" stroke="#5f6878" strokeWidth="2.5" />
        <circle cx="27" cy="-18" r="12" fill="#8f98a8" />
        <path d="M17 -9 Q27 -2 36 -9" stroke="#5e9f8f" strokeWidth="6" fill="none" />
        <circle cx="31" cy="-21" r="2.6" fill="#1b1f27" />
        <path d="M38 -19 L48 -16 L38 -13 Z" fill="#e0a96d" />
        <path d="M-5 18 v10 M8 18 v10" stroke="#d27a6b" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>
  )
}

const face = (u, v) => [170 - 90 * v + (620 + 180 * v) * u, 90 + 200 * v]
const spots = [[.12, .3], [.2, .62], [.33, .2], [.41, .78], [.52, .45], [.6, .15], [.68, .7], [.77, .35], [.86, .82], [.27, .9], [.93, .5]]

function BirdScene() {
  return (
    <>
      <defs>
        {sky('bs-sky')}
        <linearGradient id="bs-gap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141b2b" /><stop offset="1" stopColor="#353f53" /></linearGradient>
        {glass('bs-glass')}
        <pattern id="bs-mesh" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0L18 18M18 0L0 18" stroke="#d6dce6" strokeWidth="1.8" /></pattern>
      </defs>
      <rect width="960" height="520" fill="url(#bs-sky)" />
      <rect y="420" width="960" height="100" fill="#d3d8e0" />
      <rect y="420" width="960" height="6" fill="#bcc3ce" />
      <rect x="80" y="302" width="800" height="118" fill="url(#bs-gap)" />
      {[110, 473, 836].map((x) => <rect key={x} x={x} y="302" width="14" height="118" fill="#8c95a5" />)}
      <polygon points="170,90 790,90 880,290 80,290" fill="url(#bs-glass)" />
      <g stroke="#7f9be0" strokeOpacity=".45" strokeWidth="2">
        {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={face(i / 6, 0)[0]} y1="90" x2={face(i / 6, 1)[0]} y2="290" />)}
        {[1, 2].map((j) => <line key={j} x1={face(0, j / 3)[0]} y1={face(0, j / 3)[1]} x2={face(1, j / 3)[0]} y2={face(1, j / 3)[1]} />)}
      </g>
      <polygon points="170,90 790,90 880,290 80,290" fill="none" stroke="#c9d0db" strokeWidth="6" strokeLinejoin="round" />
      <rect x="80" y="290" width="800" height="12" fill="#9aa3b2" />
      <g className="off-only">
        {spots.map(([u, v], i) => {
          const [x, y] = face(u, v)
          return <g key={i}><ellipse cx={x} cy={y} rx={9 + (i % 3) * 4} ry={6 + (i % 2) * 3} fill="#f3f0e8" /><circle cx={x + 3} cy={y - 1} r="3" fill="#b9b2a3" /></g>
        })}
        <g transform="translate(330 412)">
          <ellipse rx="56" ry="11" fill="#7a5b38" />
          <path d="M-50 -4 L40 -12 M-40 -10 L52 0 M-30 4 L46 -8 M-56 2 L20 -14" stroke="#a5834f" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="-6" cy="-9" rx="9" ry="6.5" fill="#f4efe4" /><ellipse cx="10" cy="-9" rx="9" ry="6.5" fill="#ece5d6" />
        </g>
        <path d="M640 440 q10 -8 22 -2 M700 452 q8 -6 18 0" stroke="#f3f0e8" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <Pigeon x={215} y={384} s={0.85} flip fx={-160} d={0.1} />
      <Pigeon x={590} y={390} s={0.9} fx={220} />
      <Pigeon x={640} y={67} s={0.78} fx={160} d={0.25} />
      <g className="grow">
        <rect x="80" y="302" width="800" height="118" fill="url(#bs-mesh)" />
        <rect x="80" y="302" width="800" height="118" fill="none" stroke="#e7ebf1" strokeWidth="4" />
        {[100, 300, 500, 700, 860].map((x) => <rect key={x} x={x - 6} y="296" width="12" height="12" rx="2" fill="#f5b210" />)}
      </g>
    </>
  )
}

/* ---- Install: a Karachi home before and after solar ---- */

function InstallScene() {
  const panels = [232, 362, 492]
  return (
    <>
      <defs>{sky('is-sky')}{glass('is-glass')}</defs>
      <rect width="960" height="520" fill="url(#is-sky)" />
      <Sun x={790} y={92} />
      <rect y="450" width="960" height="70" fill="#d3d8e0" />
      <rect y="450" width="960" height="5" fill="#bcc3ce" />
      {/* grid pole and wire */}
      <rect x="86" y="180" width="10" height="270" fill="#7b8494" />
      <rect x="62" y="190" width="58" height="8" rx="2" fill="#7b8494" />
      <path d="M116 194 Q160 230 200 246" stroke="#4b5563" strokeWidth="2.5" fill="none" />
      {/* house */}
      <rect x="200" y="232" width="420" height="218" fill="#efe6d8" />
      <rect x="192" y="220" width="436" height="16" fill="#dccfbb" />
      <rect x="200" y="340" width="420" height="8" fill="#e2d7c5" />
      {[[236, 262], [336, 262], [470, 262], [556, 262], [236, 368], [520, 368]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect className="win" x={x} y={y} width="52" height="50" rx="3" />
          <path d={`M${x + 26} ${y} v50 M${x} ${y + 25} h52`} stroke="#efe6d8" strokeWidth="3" />
        </g>
      ))}
      <rect x="388" y="360" width="64" height="90" rx="3" fill="#8a5a3c" />
      <circle cx="440" cy="408" r="3.5" fill="#f5d48a" />
      {/* panels on frames, dropped in by the team */}
      {panels.map((x, i) => (
        <g key={x} className="pv-drop" style={{ transitionDelay: `${i * 0.18}s` }}>
          <rect x={x + 12} y="196" width="6" height="26" fill="#8c95a5" />
          <rect x={x + 102} y="166" width="6" height="56" fill="#8c95a5" />
          <polygon points={`${x},206 ${x + 122},206 ${x + 112},150 ${x + 10},150`} fill="url(#is-glass)" stroke="#c9d0db" strokeWidth="3" strokeLinejoin="round" />
          <path d={`M${x + 41} 206 L${x + 44} 150 M${x + 81} 206 L${x + 78} 150 M${x + 5} 178 H${x + 117}`} stroke="#7f9be0" strokeOpacity=".5" strokeWidth="2" />
        </g>
      ))}
      {/* inverter and battery beside the house */}
      <g className="grow-up">
        <rect x="650" y="386" width="62" height="64" rx="6" fill="#e9edf3" stroke="#c2c9d4" strokeWidth="2" />
        {[0, 1, 2].map((i) => <rect key={i} x="662" y={398 + i * 16} width="38" height="10" rx="2" fill="#22c55e" />)}
        <rect x="654" y="314" width="54" height="64" rx="6" fill="#f8f9fb" stroke="#c2c9d4" strokeWidth="2" />
        <rect x="664" y="326" width="34" height="14" rx="2" fill="#1d2a44" />
        <circle cx="681" cy="360" r="4.5" fill="#22c55e" />
      </g>
      <path className="flow" d="M560 186 C 640 186, 681 240, 681 312" stroke="#f5b210" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path className="flow" d="M652 350 C 630 350, 626 350, 620 350" stroke="#f5b210" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  )
}

/* ---- Charge: an e-bike rides into a solar bay ---- */

function Scooter({ x, y, color = '#2146c7' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-62 -8 Q-64 -40 -32 -46 L12 -46 Q24 -46 26 -32 L32 -8 Z" fill={color} />
      <rect x="-48" y="-60" width="48" height="13" rx="6" fill="#222b3a" />
      <path d="M-24 -8 L34 -8" stroke="#222b3a" strokeWidth="8" />
      <path d="M26 -14 L42 -78" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <path d="M30 -84 L58 -88" stroke="#222b3a" strokeWidth="7" strokeLinecap="round" />
      <circle cx="47" cy="-70" r="6" fill="#fde68a" />
      {[-42, 46].map((cx) => <g key={cx}><circle cx={cx} r="22" fill="#1f2937" /><circle cx={cx} r="9" fill="#aab2bf" /></g>)}
    </g>
  )
}

function Bay({ x, busy }) {
  return (
    <g>
      <rect x={x - 10} y="330" width="20" height="100" rx="4" fill="#eef1f5" stroke="#c2c9d4" strokeWidth="2" />
      <rect x={x - 6} y="340" width="12" height="9" rx="2" fill="#1d2a44" />
      <circle className={busy ? 'led-busy' : 'led'} cx={x} cy="362" r="4" />
    </g>
  )
}

function ChargeScene() {
  return (
    <>
      <defs>{sky('cs-sky')}{glass('cs-glass')}</defs>
      <rect width="960" height="520" fill="url(#cs-sky)" />
      <Sun x={150} y={92} />
      <rect y="430" width="960" height="90" fill="#d3d8e0" />
      <rect y="430" width="960" height="5" fill="#bcc3ce" />
      <path d="M0 482 H960" stroke="#f8fafc" strokeWidth="5" strokeDasharray="40 30" />
      {/* canopy */}
      {[262, 516, 770].map((x) => <rect key={x} x={x - 6} y="190" width="12" height="240" fill="#8c95a5" />)}
      <polygon points="222,212 806,160 814,180 230,234" fill="url(#cs-glass)" stroke="#c9d0db" strokeWidth="3" strokeLinejoin="round" />
      <path d="M368 199 L374 221 M514 186 L520 208 M660 173 L666 195" stroke="#7f9be0" strokeOpacity=".6" strokeWidth="2.5" />
      {/* station battery */}
      <rect x="728" y="318" width="62" height="112" rx="6" fill="#f3f5f8" stroke="#c2c9d4" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="lvl" x="741" y={334 + i * 22} width="36" height="14" rx="2" style={{ transitionDelay: `${0.9 + (3 - i) * 0.25}s` }} />)}
      <Bay x={282} busy />
      <Bay x={446} />
      <Bay x={610} />
      <Scooter x={350} y={408} color="#0f766e" />
      <path d="M282 368 Q296 398 318 358" stroke="#1f2937" strokeWidth="4" fill="none" />
      {/* the rider's bike */}
      <g className="ride">
        <Scooter x={514} y={408} />
        <Gauge x={478} y={262} />
      </g>
      <path className="cable" d="M446 368 Q460 400 482 358" stroke="#1f2937" strokeWidth="4" fill="none" />
      <path className="flow" d="M730 172 C 770 196, 759 260, 759 312" stroke="#f5b210" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path className="flow" d="M728 404 C 660 420, 540 420, 456 404" stroke="#f5b210" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  )
}

/* ---- Connect: an EV stuck on the road, and a mobile charger that comes to it ---- */

function Car({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-124 -4 L-124 -32 Q-122 -46 -100 -50 L-64 -54 Q-38 -86 -2 -88 L40 -88 Q72 -86 94 -56 L120 -50 Q132 -46 132 -30 L132 -4 Z" fill="#eef1f6" stroke="#b5bdc9" strokeWidth="2.5" />
      <path d="M-52 -56 Q-32 -80 -4 -81 L36 -81 Q60 -79 78 -56 Z" fill="#33415c" />
      <path d="M12 -81 V-56" stroke="#eef1f6" strokeWidth="4" />
      <rect className="hazard" x="122" y="-46" width="10" height="8" rx="2" />
      <rect className="hazard" x="-124" y="-46" width="10" height="8" rx="2" />
      {[-76, 84].map((cx) => <g key={cx}><circle cx={cx} r="24" fill="#1f2937" /><circle cx={cx} r="10" fill="#aab2bf" /></g>)}
    </g>
  )
}

function Van({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-96 -6 L-96 -92 Q-96 -100 -88 -100 L40 -100 Q50 -100 56 -90 L86 -52 Q96 -48 96 -36 L96 -6 Z" fill="#fff" stroke="#b5bdc9" strokeWidth="2.5" />
      <path d="M46 -88 L76 -52 L46 -52 Z" fill="#33415c" />
      <rect x="-96" y="-46" width="192" height="12" fill="#2146c7" />
      <path d="M-30 -86 L-44 -62 L-32 -62 L-40 -50 L-18 -72 L-30 -72 L-22 -86 Z" fill="#f5b210" />
      {[-56, 60].map((cx) => <g key={cx}><circle cx={cx} r="22" fill="#1f2937" /><circle cx={cx} r="9" fill="#aab2bf" /></g>)}
    </g>
  )
}

function ConnectScene() {
  return (
    <>
      <defs>{sky('ns-sky', '#d6e2f3', '#f1f5fa')}</defs>
      <rect width="960" height="520" fill="url(#ns-sky)" />
      <g fill="#c6cfdc">
        <rect x="40" y="170" width="70" height="170" /><rect x="120" y="120" width="56" height="220" /><rect x="186" y="200" width="90" height="140" />
        <rect x="620" y="150" width="64" height="190" /><rect x="694" y="100" width="58" height="240" /><rect x="762" y="190" width="96" height="150" /><rect x="866" y="140" width="70" height="200" />
      </g>
      <rect y="336" width="960" height="24" fill="#d8dde5" />
      <rect y="360" width="960" height="110" fill="#4b5563" />
      <path d="M0 418 H960" stroke="#e5e7eb" strokeWidth="5" strokeDasharray="44 32" />
      <rect y="470" width="960" height="50" fill="#cfd5de" />
      <Car x={606} y={398} />
      <Gauge x={570} y={250} />
      <g className="drop-pin">
        <path d="M606 236 C 586 210, 580 196, 580 186 A26 26 0 1 1 632 186 C 632 196, 626 210, 606 236 Z" fill="#2146c7" />
        <circle cx="606" cy="186" r="10" fill="#fff" />
      </g>
      <g className="ride"><Van x={262} y={398} /></g>
      <path className="cable" d="M356 362 Q420 420 484 364" stroke="#1f2937" strokeWidth="4" fill="none" />
    </>
  )
}

/* ---- The demo: a scene, what it means, and one button ---- */

function SceneDemo({ cls, label, titles, rows, buttons, children }) {
  const [on, setOn] = useState(false)
  const now = rows[on ? 1 : 0]
  return (
    <div className={`wipe scene-toy ${cls} ${on ? 'on' : ''}`}>
      <div className="wipe-stage">
        <svg viewBox="0 0 960 520" aria-hidden="true">{children}</svg>
      </div>
      <div className="wipe-side" aria-live="polite">
        <p className="scene-label">{label}</p>
        <p className="scene-state">{titles[on ? 1 : 0]}</p>
        <ul className="scene-checks">
          {now.map(([t, d]) => (
            <li key={t} className={on ? 'ok' : 'bad'}>
              <span className="scene-mark" aria-hidden="true">{on ? '\u2713' : '!'}</span>
              <span><strong>{t}</strong><small>{d}</small><span className="vh">{on ? 'Sorted.' : 'Problem.'}</span></span>
            </li>
          ))}
        </ul>
        <div className="actions">
          {on
            ? <button type="button" className="btn btn-ghost" onClick={() => setOn(false)}>{buttons[1]}</button>
            : <button type="button" className="btn" onClick={() => setOn(true)}>{buttons[0]}</button>}
        </div>
      </div>
    </div>
  )
}

export function BirdGuard() {
  return (
    <SceneDemo
      cls="birds-toy"
      label="This roof"
      titles={['Pigeons moving in', 'Bird-proofed']}
      buttons={['Fit the mesh', 'Take the mesh off']}
      rows={[
        [
          ['Nesting under the panels', 'The shady gap is a safe, warm place for a nest.'],
          ['Droppings on the glass', 'They block sunlight, and rain does not wash them off.'],
          ['Cables under the panels', 'Nests and droppings sit right on top of the wiring.'],
        ],
        [
          ['Nesting under the panels', 'The gap is closed, so there is nowhere to nest.'],
          ['Droppings on the glass', 'Cleaned off during the visit, with no nest above to bring more.'],
          ['Cables under the panels', 'Covered by the mesh and checked by the team.'],
        ],
      ]}
    >
      <BirdScene />
    </SceneDemo>
  )
}

export function SolarHome() {
  return (
    <SceneDemo
      cls="install-toy"
      label="This home"
      titles={['Paying for every unit', 'Running on sunlight']}
      buttons={['Install solar', 'Start again']}
      rows={[
        [
          ['Electricity bill', 'Every unit comes from the grid at full price.'],
          ['Load-shedding', 'When the grid goes, the lights and fans go too.'],
          ['Sun on the roof', 'Hours of strong sunlight every day, and none of it used.'],
        ],
        [
          ['Electricity bill', 'Daytime units come from your own roof, so the bill drops.'],
          ['Load-shedding', 'With a battery, the lights and fans keep running.'],
          ['Sun on the roof', 'The panels turn it into power for the house.'],
        ],
      ]}
    >
      <InstallScene />
    </SceneDemo>
  )
}

export function SolarBay() {
  return (
    <SceneDemo
      cls="charge-toy"
      label="This rider"
      titles={['Battery almost empty', 'Charging on sunlight']}
      buttons={['Ride in and plug in', 'Start again']}
      rows={[
        [
          ['Battery', 'Nearly flat, with no safe place to charge nearby.'],
          ['Power', 'Charging at home stops during load-shedding.'],
          ['Cost', 'Every charge at home adds to the electricity bill.'],
        ],
        [
          ['Battery', 'Charging in a metered bay at the station.'],
          ['Power', 'Solar panels fill the station battery, so charging carries on through load-shedding.'],
          ['Cost', `${rs(station.price)} an hour, the trial price. Bring your own charger.`],
        ],
      ]}
    >
      <ChargeScene />
    </SceneDemo>
  )
}

export function RoadRescue() {
  return (
    <SceneDemo
      cls="connect-toy"
      label="This driver"
      titles={['Stuck with a flat battery', 'Help is here']}
      buttons={['Call EV Connect', 'Start again']}
      rows={[
        [
          ['Battery', 'Almost flat, and the nearest charger is too far to reach.'],
          ['Help', 'Calling around to find someone who works on electric cars.'],
          ['Price', 'No idea what it will cost until someone turns up.'],
        ],
        [
          ['Battery', 'A mobile charger tops it up right where the car stopped.'],
          ['Help', 'EV Connect sends the location to a partner nearby.'],
          ['Price', 'The partner\u2019s charge is shown before the driver confirms.'],
        ],
      ]}
    >
      <ConnectScene />
    </SceneDemo>
  )
}

// Still drawings, used by <Photo n="art-..."> where we have no suitable photo
const still = (scene) => (alt) => (
  <svg className="scene-art on" viewBox="0 0 960 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label={alt}>{scene}</svg>
)
export const arts = {
  'art-install': still(<InstallScene />),
  'art-charge': still(<ChargeScene />),
  'art-connect': still(<ConnectScene />),
}
