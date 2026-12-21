import { useState } from 'react'
import { rs } from '../data.js'
import { useInView } from './Media.jsx'

const short = (n) => {
  const a = Math.abs(n)
  const t = a >= 1e6 ? `${(a / 1e6).toFixed(2)}M` : `${Math.round(a / 1000)}K`
  return (n < 0 ? '−' : '') + t
}
const full = (n) => (n < 0 ? '−' : '') + rs(Math.abs(n))

// Revenue and profit for three years, with room below the line for a loss.
export function YearChart({ revenue, profit, notes, profitLabel = 'Profit before tax' }) {
  const [ref, seen] = useInView()
  const [on, setOn] = useState(null)
  const max = Math.max(...revenue)
  const min = Math.min(0, ...profit)
  const span = max - min
  const zero = (-min / span) * 100

  const bar = (v, kind) => {
    const h = (Math.abs(v) / span) * 100
    return (
      <span
        className={`bar ${kind} ${v < 0 ? 'down' : ''}`}
        style={{ height: seen ? `${h}%` : 0, ...(v < 0 ? { top: `${100 - zero}%` } : { bottom: `${zero}%` }) }}
      >
        <b>{short(v)}</b>
      </span>
    )
  }

  return (
    <div className="chart" ref={ref}>
      <ul className="legend">
        <li><i className="key rev" />Revenue</li>
        <li><i className="key pro" />{profitLabel}</li>
      </ul>
      <div className="plot" onPointerLeave={() => setOn(null)}>
        <span className="axis" style={{ bottom: `${zero}%` }} />
        {revenue.map((r, i) => (
          <button
            key={i}
            type="button"
            className={`year ${on !== null && on !== i ? 'dim' : ''}`}
            onPointerEnter={() => setOn(i)}
            onFocus={() => setOn(i)}
            onBlur={() => setOn(null)}
            onClick={() => setOn(i)}
            aria-label={`Year ${i + 1}: revenue ${full(r)}, ${profitLabel.toLowerCase()} ${full(profit[i])}`}
          >
            <span className="slot">{bar(r, 'rev')}</span>
            <span className="slot">{bar(profit[i], 'pro')}</span>
          </button>
        ))}
      </div>
      <div className="years" aria-hidden="true">{revenue.map((_, i) => <span key={i}>Year {i + 1}</span>)}</div>
      <p className="readout" aria-live="polite">
        {on === null
          ? 'Point at or tap a year for details.'
          : <><strong>Year {on + 1}</strong> {full(revenue[on])} earned, {full(profit[on])} {profitLabel.toLowerCase()}. {notes?.[on]}</>}
      </p>
      <details>
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th scope="col">Rs</th>{revenue.map((_, i) => <th key={i} scope="col" className="n">Year {i + 1}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Revenue</th>{revenue.map((v, i) => <td key={i} className="n">{v.toLocaleString('en-US')}</td>)}</tr>
            <tr><th scope="row">{profitLabel}</th>{profit.map((v, i) => <td key={i} className={v < 0 ? 'n neg' : 'n'}>{v.toLocaleString('en-US').replace('-', '−')}</td>)}</tr>
          </tbody>
        </table>
      </details>
    </div>
  )
}

// Where a budget goes. Every row keeps its number; tapping one shows its share.
export function CostBars({ items }) {
  const [ref, seen] = useInView()
  const [on, setOn] = useState(null)
  const total = items.reduce((t, i) => t + i[1], 0)
  const max = Math.max(...items.map((i) => i[1]))
  return (
    <div className="costs" ref={ref} onPointerLeave={() => setOn(null)}>
      {items.map(([name, v, note], i) => (
        <button
          key={name}
          type="button"
          className={on === i ? 'on' : ''}
          onPointerEnter={() => setOn(i)}
          onFocus={() => setOn(i)}
          onBlur={() => setOn(null)}
          onClick={() => setOn(i)}
          aria-label={`${name}: ${rs(v)}, ${Math.round((v / total) * 100)}% of the total`}
        >
          <span className="cost-name">{name}</span>
          <span className="cost-line">
            <i style={{ width: seen ? `${(v / max) * 100}%` : 0, transitionDelay: `${i * 45}ms` }} />
            <b>{v.toLocaleString('en-US')}</b>
          </span>
          {note && on === i && <small>{note}</small>}
        </button>
      ))}
      <p className="readout" aria-live="polite">
        {on === null
          ? <><strong>Total {rs(total)}</strong></>
          : <><strong>{items[on][0]}</strong> is {Math.round((items[on][1] / total) * 100)}% of the {rs(total)} total.</>}
      </p>
    </div>
  )
}
