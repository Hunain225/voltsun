import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { services } from '../data.js'

const titles = {
  '/': 'VoltSun: solar, from your roof to your ride',
  '/plan': 'Business plan | VoltSun',
  '/book': 'Book a service | VoltSun',
  '/requests': 'My requests | VoltSun',
  '/credits': 'Photo credits | VoltSun',
  ...Object.fromEntries(services.flatMap((s) => [
    [s.path, `${s.name} | VoltSun`],
    ...s.pages.map(([slug, label]) => [`${s.path}/${slug}`, `${label}: ${s.name} | VoltSun`]),
  ])),
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <circle cx="16" cy="11" r="7" fill="var(--sun)" />
      <path d="M4 28l4-10h16l4 10z" fill="var(--blue)" />
      <path d="M16 18v10M6 23h20" stroke="#fff" strokeWidth="1.5" />
    </svg>
  )
}

export default function Layout() {
  const { pathname, search, hash } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
    document.title = titles[pathname] ?? 'Page not found | VoltSun'
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <div className="wrap nav-in">
          <Link className="brand" to="/"><Logo />VoltSun</Link>
          <button
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="site-nav" className={open ? 'open' : ''} aria-label="Main">
            {services.map((s) => (
              <NavLink key={s.id} to={s.path}>{s.short}</NavLink>
            ))}
            <NavLink to="/plan">Business plan</NavLink>
            <Link className="btn btn-sm" to="/book">Book a service</Link>
          </nav>
        </div>
      </header>
      <main id="main"><div className="page" key={pathname + search}><Outlet /></div></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <p className="foot-brand">VoltSun</p>
            <p>
              A group project for the Entrepreneurship course, BS Computer Science,
              Sindh Madressatul Islam University, Karachi.
            </p>
          </div>
          <ul>
            {services.map((s) => (
              <li key={s.id}><Link to={s.path}>{s.name}</Link></li>
            ))}
          </ul>
          <ul>
            <li><Link to="/book">Book a service</Link></li>
            <li><Link to="/requests">My requests</Link></li>
            <li><Link to="/plan">Business plan</Link></li>
            <li><Link to="/#team">Team</Link></li>
            <li><Link to="/credits">Photo credits</Link></li>
          </ul>
          <p className="foot-note">
            VoltSun is a proposed business. Prices are planning figures, and bookings
            made here are not sent to a live team yet.
          </p>
        </div>
      </footer>
    </>
  )
}
