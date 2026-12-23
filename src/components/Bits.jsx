import { useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { byId } from '../data.js'
import { Photo } from './Media.jsx'

export function SubNav({ id }) {
  const s = byId[id]
  const bar = useRef(null)
  // On a phone the tabs scroll sideways, so bring the open one into view
  useEffect(() => {
    const on = bar.current.querySelector('.active')
    if (on) bar.current.scrollLeft = on.offsetLeft - 20
  })
  return (
    <nav ref={bar} className="subnav" aria-label={`${s.name} pages`}>
      <div className="wrap">
        <NavLink end to={s.path}>Overview</NavLink>
        {s.pages.map(([slug, label]) => <NavLink key={slug} to={`${s.path}/${slug}`}>{label}</NavLink>)}
        <NavLink className="sub-book" to={`${s.path}/book`}>Book</NavLink>
      </div>
    </nav>
  )
}

const heroPhoto = { install: 'install-lift', care: 'care-array', charge: 'charge-carport', connect: 'ev-post' }

// actions: optional [[link, text], ...] in place of the usual two buttons. A link that starts
// with # jumps down the same page.
export function ServiceHead({ id, title, children, actions, note }) {
  const s = byId[id]
  const ph = heroPhoto[id]
  return (
    <>
      <section className="hero-photo s-hero">
        <img src={`/photos/${ph}.webp`} srcSet={`/photos/${ph}-s.webp 640w, /photos/${ph}.webp 1280w`} sizes="100vw" alt="" fetchPriority="high" />
        <div className="wrap hero-copy">
          <p className="eyebrow">{s.name}</p>
          <h1>{title}</h1>
            <p className="lede">{children}</p>
            <div className="actions">
              {actions
                ? actions.map(([to, text], i) => (to.startsWith('#')
                  ? <a key={to} className={`btn btn-lg ${i ? 'btn-light' : ''}`} href={to}>{text}</a>
                  : <Link key={to} className={`btn btn-lg ${i ? 'btn-light' : ''}`} to={to}>{text}</Link>))
                : (
                  <>
                    <Link className="btn btn-lg" to={`${s.path}/book`}>Book this service</Link>
                    <Link className="btn btn-lg btn-light" to={`${s.path}/${s.pages[0][0]}`}>Read the idea</Link>
                  </>
                )}
            </div>
            {note && <p className="hero-note">{note}</p>}
            <p className="led-by">{s.venture}, led by <strong>{s.lead}</strong></p>
        </div>
      </section>
      <SubNav id={id} />
    </>
  )
}

export function PageHead({ id, title, lead, photo, alt }) {
  return (
    <>
      <section className="p-head">
        <div className="p-head-text">
          <Link to={byId[id].path}>{byId[id].name}</Link>
          <h1>{title}</h1>
          <p className="lede">{lead}</p>
        </div>
        <Photo n={photo} alt={alt} eager sizes="(max-width: 900px) 100vw, 50vw" />
        <span className="live-wire" aria-hidden="true" />
      </section>
      <SubNav id={id} />
    </>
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

export function Next({ to, label, children }) {
  return (
    <section className="next">
      <div className="wrap next-in">
        <p>{children}</p>
        <Link className="btn btn-ghost" to={to}>{label}</Link>
      </div>
    </section>
  )
}
