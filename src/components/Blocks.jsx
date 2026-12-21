import { CostBars, YearChart } from './Charts.jsx'
import { Steps } from './Bits.jsx'
import { Count, Photo, useInView } from './Media.jsx'

// The idea, feasibility and plan pages are lists of these blocks.
// See src/content for the words and numbers.

function Table({ head, rows, foot, wide, caption }) {
  // A column is right-aligned when its header starts with "#"
  const num = head.map((h) => h.startsWith('#'))
  // Two columns always fit, so only bigger tables scroll sideways on a phone
  const scrolls = wide && head.length > 2
  return (
    <div className="table-wrap" {...(scrolls ? { tabIndex: 0, role: 'region', 'aria-label': caption ?? 'Table' } : {})}>
      <table className={scrolls ? 'wide' : ''}>
        <thead><tr>{head.map((h, i) => <th key={i} scope="col" className={num[i] ? 'n' : ''}>{h.replace('#', '')}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <th scope="row">{r[0]}</th>
              {r.slice(1).map((c, i) => <td key={i} className={num[i + 1] ? 'n' : ''}>{c}</td>)}
            </tr>
          ))}
        </tbody>
        {foot && <tfoot><tr>{foot.map((c, i) => (i ? <td key={i} className={num[i] ? 'n' : ''}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr></tfoot>}
      </table>
    </div>
  )
}

function Timeline({ items }) {
  const [ref, seen] = useInView('0px 0px -25% 0px')
  return (
    <ol className={`timeline ${seen ? 'in' : ''}`} ref={ref}>
      {items.map(([when, what, detail, goal]) => (
        <li key={when + what}>
          <span>{when}</span>
          <div><h3>{what}</h3><p>{detail}</p>{goal && <p className="goal">Target: {goal}</p>}</div>
        </li>
      ))}
    </ol>
  )
}

function Score({ items, total }) {
  const [ref, seen] = useInView()
  return (
    <div className="score" ref={ref}>
      <p className="score-total"><strong>{total}</strong> out of 5</p>
      <ul>
        {items.map(([name, n, why]) => (
          <li key={name}>
            <strong>{name}</strong>
            <span className="cells5" role="img" aria-label={`${n} out of 5`}>
              {[1, 2, 3, 4, 5].map((k) => <i key={k} className={seen && k <= n ? 'lit' : ''} style={{ transitionDelay: `${k * 90}ms` }} />)}
            </span>
            <span>{why}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const kinds = {
  text: ({ body }) => <div className="prose">{body.map((p) => <p key={p}>{p}</p>)}</div>,
  photo: ({ title, intro, body, list, photo, alt, cap, flip }) => (
    <div className={`with-photo ${flip ? 'flip' : ''}`}>
      <div>
        <h2>{title}</h2>
        {intro && <p className="intro">{intro}</p>}
        {body?.map((p) => <p key={p}>{p}</p>)}
        {list && <ul className="plain">{list.map((l) => <li key={l}>{l}</li>)}</ul>}
      </div>
      <Photo n={photo} alt={alt} cap={cap} />
    </div>
  ),
  stats: ({ items }) => (
    <dl className="stats">
      {items.map(([v, label, src]) => (
        <div key={label}>
          <dt>{typeof v === 'object' ? <Count {...v} /> : v}</dt>
          <dd>{label}{src && <span className="src">{src}</span>}</dd>
        </div>
      ))}
    </dl>
  ),
  defs: ({ items }) => (
    <dl className={`who ${items.length === 4 || items.length === 2 ? 'who-2' : ''}`}>
      {items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
    </dl>
  ),
  list: ({ items }) => <ul className="plain cols">{items.map((l) => <li key={l}>{l}</li>)}</ul>,
  table: Table,
  costs: CostBars,
  years: YearChart,
  steps: Steps,
  timeline: Timeline,
  score: Score,
  swot: ({ items }) => (
    <div className="swot">
      {items.map(([t, l]) => <div key={t}><h3>{t}</h3><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
    </div>
  ),
  risks: ({ items }) => (
    <div className="qa">
      {items.map(([t, d]) => <details key={t}><summary>{t}</summary><p>{d}</p></details>)}
    </div>
  ),
  custom: ({ C, props }) => <C {...props} />,
}

const tones = { mist: 'band-mist', ink: 'band-ink' }

export default function Blocks({ blocks }) {
  return blocks.map((b) => {
    const Kind = kinds[b.kind]
    return (
      <section className={`band ${tones[b.tone] ?? ''}`} key={b.title}>
        <div className="wrap">
          {b.kind !== 'photo' && <h2>{b.title}</h2>}
          {b.kind !== 'photo' && b.intro && <p className="intro">{b.intro}</p>}
          <Kind {...b} />
          {b.note && <p className="src block-note">{b.note}</p>}
        </div>
      </section>
    )
  })
}
