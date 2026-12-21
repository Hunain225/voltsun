// One continuous street, 1440 units wide. Each service owns a 360-unit slice,
// so the home page shows the whole street and a service page shows its own part.

function Panels({ x, y, cols, w = 38, h = 46, dusty = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) skewX(-14)`}>
      {[...Array(cols)].map((_, i) => (
        <g key={i} transform={`translate(${i * (w + 3)} 0)`}>
          <rect width={w} height={h} rx="1.5" className={i < dusty ? 'pv-dusty' : 'pv'} />
          <path
            d={`M${w / 3} 0V${h}M${(2 * w) / 3} 0V${h}M0 ${h / 3}H${w}M0 ${(2 * h) / 3}H${w}`}
            className="pv-line"
          />
        </g>
      ))}
    </g>
  )
}

function Bike({ x }) {
  return (
    <g transform={`translate(${x} 0)`} className="bike">
      <circle cx="0" cy="363" r="14" />
      <circle cx="50" cy="363" r="14" />
      <path d="M0 363L14 340H38L50 363M38 340L43 322H34" />
      <path d="M2 336H24" strokeWidth="7" />
      <rect x="14" y="342" width="22" height="13" rx="3" className="bike-pack" />
    </g>
  )
}

function Skyline() {
  return (
    <path
      className="skyline"
      d="M0 380V300H34V270H88V310H120V250H150V236H176V250H196V320H290V280H352V300H392V262H440V320H500V288H560V240H584V226H604V240H622V310H690V276H744V320H800V292H850V254H904V310H960V280H1016V320H1062V262H1098V240H1130V262H1160V316H1226V284H1290V246H1330V300H1376V270H1440V380Z"
    />
  )
}

function House() {
  return (
    <g>
      <rect x="0" y="334" width="60" height="46" className="wall-b" />
      <g className="flowers">
        <circle cx="8" cy="332" r="12" /><circle cx="24" cy="326" r="13" />
        <circle cx="40" cy="333" r="11" /><circle cx="32" cy="344" r="9" />
        <circle cx="14" cy="346" r="8" />
      </g>
      <rect x="56" y="196" width="206" height="184" className="wall-a" />
      <rect x="48" y="184" width="222" height="14" className="trim" />
      <rect x="56" y="282" width="206" height="7" className="trim" />
      <rect x="78" y="218" width="42" height="42" className="win" />
      <rect x="138" y="218" width="42" height="42" className="win" />
      <rect x="198" y="218" width="42" height="42" className="win" />
      <rect x="78" y="308" width="62" height="36" className="win" />
      <rect x="180" y="306" width="42" height="74" className="door" />
      <rect x="64" y="146" width="36" height="38" rx="5" className="tank" />
      <path d="M130 184V166M246 184V146" className="strut" />
      <Panels x={136} y={132} cols={3} w={36} h={44} />
      <path d="M300 380L276 190M312 378L288 188M280 214l12-2M284 244l12-2M288 274l12-2M291 304l12-2M295 334l12-2" className="ladder" />
      <path d="M332 380V150" className="mast" />
      <g transform="translate(332 150)">
        <g className="rotor">
          <path d="M0 0L-4 -22L0 -46L3 -20Z" />
          <path d="M0 0L-4 -22L0 -46L3 -20Z" transform="rotate(120)" />
          <path d="M0 0L-4 -22L0 -46L3 -20Z" transform="rotate(240)" />
        </g>
        <circle r="5" className="hub" />
      </g>
    </g>
  )
}

function Shops() {
  return (
    <g transform="translate(360 0)">
      <rect x="30" y="240" width="296" height="140" className="wall-c" />
      <rect x="22" y="228" width="312" height="14" className="trim" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${46 + i * 92} 0)`}>
          <rect x="4" y="300" width="72" height="80" className={i === 1 ? 'win' : 'shutter'} />
          <path d="M-2 280H82L88 304H-8Z" className={i === 1 ? 'awning-b' : 'awning-a'} />
        </g>
      ))}
      <path d="M58 228V214M300 228V214" className="strut" />
      <Panels x={60} y={166} cols={6} w={38} h={52} dusty={3} />
      <g className="person">
        <path d="M206 228L209 202H221L226 228" className="legs" />
        <rect x="205" y="168" width="20" height="38" rx="7" className="vest" />
        <circle cx="215" cy="156" r="8.5" className="skin" />
        <path d="M205.500 154a9.500 9.500 0 0 1 19 0Z" className="helmet" />
        <path d="M209 178L188 190M220 178L196 184" className="arm" />
        <path d="M226 196L158 182" className="pole" />
        <rect x="146" y="170" width="13" height="23" rx="3" className="brush" transform="rotate(12 152 181)" />
      </g>
      <path d="M248 214h20l-3 14h-14Z" className="bucket" />
    </g>
  )
}

function Station() {
  return (
    <g transform="translate(720 0)">
      <path d="M46 380V222M316 380V206" className="post" />
      <path d="M20 224L346 200V210L20 234Z" className="trim" />
      <g transform="translate(34 178) skewY(-4.200)">
        <Panels x={12} y={0} cols={7} w={39} h={42} />
      </g>
      {[66, 118, 170, 222].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="296" width="10" height="84" className="pump" />
          <circle cx={x} cy="306" r="3" className="led" />
        </g>
      ))}
      <Bike x={74} />
      <Bike x={178} />
      <rect x="258" y="308" width="46" height="72" rx="4" className="cabinet" />
      <path d="M284 320L271 346H280L277 366L292 338H283Z" className="bolt" />
    </g>
  )
}

function Road() {
  return (
    <g transform="translate(1080 0)">
      <rect x="52" y="286" width="30" height="94" rx="5" className="cabinet" />
      <rect x="58" y="294" width="18" height="16" rx="2" className="led" />
      <path d="M67 176c-20 0-33 14-33 32 0 23 33 52 33 52s33-29 33-52c0-18-13-32-33-32Z" className="pin" />
      <path d="M70 188L57 212H66L63 230L78 204H69Z" className="bolt-ink" />
      <path d="M82 326C106 326 100 352 128 346" className="lead" />
      <path d="M124 364V340C124 332 132 328 150 326L176 300C180 296 186 294 194 294H238C248 294 254 297 260 303L280 326C304 329 312 336 312 346V364Z" className="car" />
      <path d="M170 324L187 306C189 304 192 303 195 303H212V324ZM220 303H237C243 303 247 305 251 309L264 324H220Z" className="glass" />
      <circle cx="162" cy="364" r="16" className="tyre" /><circle cx="162" cy="364" r="7" className="rim" />
      <circle cx="274" cy="364" r="16" className="tyre" /><circle cx="274" cy="364" r="7" className="rim" />
    </g>
  )
}

// The cable that joins all four. A slice only draws its own riser,
// and lets the cable run off the sides of the page.
const cable = 'M262 196V404H1147V380M676 236V404M1001 380V404'
const cableSlices = [
  'M262 196V404H5000',
  'M676 236V404M-3000 404H5000',
  'M1001 380V404M-3000 404H5000',
  'M-3000 404H1147V380',
]

export default function Scene({ slice }) {
  const whole = slice == null
  const x = whole ? 0 : slice * 360
  const w = whole ? 1440 : 360
  const wire = whole ? cable : cableSlices[slice]
  const parts = [House, Shops, Station, Road]
  return (
    <svg className="scene" viewBox={`${x} 92 ${w} 340`} aria-hidden="true">
      <svg x={x} y="92" width={w} height="340" viewBox={`${x} 92 ${w} 340`}><Skyline /></svg>
      <rect x="-3000" y="380" width="8000" height="60" className="ground" />
      {parts.map((Part, i) => (whole || i === slice) && <Part key={i} />)}
      <path d={wire} className="wire" />
      <path d={wire} className="pulse" />
    </svg>
  )
}
