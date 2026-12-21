import { Link } from 'react-router-dom'
import { byId, services } from '../data.js'
import Scene from './Scene.jsx'

export function ServiceHead({ id, title, children, book }) {
  const i = services.findIndex((s) => s.id === id)
  const s = byId[id]
  return (
    <section className="s-head" data-time="day">
      <div className="wrap s-head-in">
        <div className="s-head-text">
          <h1>{title}</h1>
          <p className="lede">{children}</p>
          <div className="actions">
            <Link className="btn" to={book ?? `/book?service=${id}`}>Book {s.short === 'Connect' ? 'EV help' : 'this service'}</Link>
          </div>
          <p className="led-by">{s.venture}, led by <strong>{s.lead}</strong></p>
        </div>
        <Scene slice={i} />
      </div>
    </section>
  )
}

export function Steps({ items }) {
  return (
    <ol className="steps">
      {items.map(([t, d]) => (
        <li key={t}><h3>{t}</h3>{d && <p>{d}</p>}</li>
      ))}
    </ol>
  )
}

export function Next({ id, children }) {
  const s = byId[id]
  return (
    <section className="next">
      <div className="wrap next-in">
        <p>{children}</p>
        <Link className="btn btn-ghost" to={s.path}>Go to {s.name}</Link>
      </div>
    </section>
  )
}
