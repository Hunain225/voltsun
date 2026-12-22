import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { contact, services } from '../data.js'
import { online } from '../db.js'
import Icon from './Icons.jsx'

const titles = {
  '/': 'VoltSun: solar, from your roof to your ride',
  '/plan': 'Business plan | VoltSun',
  '/book': 'Book a service | VoltSun',
  '/requests': 'My requests | VoltSun',
  '/credits': 'Photo credits | VoltSun',
  '/about': 'About us | VoltSun',
  '/contact': 'Contact | VoltSun',
  '/faq': 'Questions and answers | VoltSun',
  '/policies': 'Privacy, terms and disclaimer | VoltSun',
  '/team': 'Team | VoltSun',
  ...Object.fromEntries(services.flatMap((s) => [
    [s.path, `${s.name} | VoltSun`],
    ...s.pages.map(([slug, label]) => [`${s.path}/${slug}`, `${label}: ${s.name} | VoltSun`]),
  ])),
}

// Hover opens a menu only where there is a mouse and the full menu bar
const canHover = () => window.matchMedia('(hover: hover) and (min-width: 1081px)').matches

// True when a team member is signed in on this browser (Supabase keeps the session here)
const signedIn = () => {
  try { return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')) } catch { return false }
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--ink)" />
      <path d="M17.5 6L9 18h6l-1 8 8.5-12h-6z" fill="var(--sun)" />
    </svg>
  )
}

function Drop({ s, open, setOpen }) {
  const id = `menu-${s.id}`
  return (
    <div
      className={`nav-item ${open ? 'open' : ''}`}
      onMouseEnter={() => canHover() && setOpen(s.id)}
      onMouseLeave={() => canHover() && setOpen(null)}
    >
      <NavLink to={s.path}>{s.short}</NavLink>
      <button
        type="button"
        className="caret"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`More ${s.short} pages`}
        onClick={() => setOpen(open ? null : s.id)}
      >
        <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </button>
      <div className="drop" id={id} onClick={(e) => e.target.closest('a') && setOpen(null)}>
        <p className="drop-head"><strong>{s.name}</strong>{s.line}</p>
        <ul>
          <li><NavLink end to={s.path}>Overview</NavLink></li>
          {s.pages.map(([slug, label]) => <li key={slug}><NavLink to={`${s.path}/${slug}`}>{label}</NavLink></li>)}
        </ul>
        <Link className="drop-book" to={`/book?service=${s.id}`}>Book {s.short} <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  )
}

export default function Layout() {
  const { pathname, search, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [drop, setDrop] = useState(null)
  const nav = useRef(null)
  const [member, setMember] = useState(signedIn)
  const app = pathname === '/team'

  useEffect(() => {
    setOpen(false)
    setDrop(null)
    document.title = titles[pathname] ?? 'Page not found | VoltSun'
    setMember(signedIn())
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, search, hash])

  // Close an open menu on a click outside it
  useEffect(() => {
    if (!drop) return
    const away = (e) => !nav.current.contains(e.target) && setDrop(null)
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [drop])

  const escape = (e) => {
    if (e.key !== 'Escape' || !drop) return
    nav.current.querySelector(`[aria-controls="menu-${drop}"]`)?.focus()
    setDrop(null)
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`nav ${app ? 'nav-app' : ''}`}>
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
          <nav id="site-nav" ref={nav} className={open ? 'open' : ''} aria-label="Main" onKeyDown={escape}>
            <NavLink end to="/">Home</NavLink>
            {services.map((s) => <Drop key={s.id} s={s} open={drop === s.id} setOpen={setDrop} />)}
            <NavLink to="/plan">Business plan</NavLink>
            <span className="nav-end">
              {online && <NavLink className="nav-login" to="/team"><Icon name={member ? 'all' : 'login'} size={18} />{member ? 'Dashboard' : 'Log in'}</NavLink>}
              <Link className="btn btn-sm" to="/book">Book a service</Link>
            </span>
          </nav>
        </div>
      </header>
      <main id="main" className={app ? 'is-app' : ''}><div className="page" key={pathname + search}><Outlet /></div></main>
      {!app && <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <p className="foot-brand"><Logo />VoltSun</p>
            <p>
              A group project for the Entrepreneurship course, BS Computer Science,
              Sindh Madressatul Islam University, Karachi.
            </p>
          </div>
          <ul>
            <li className="foot-h">Services</li>
            {services.map((s) => (
              <li key={s.id}><Link to={s.path}>{s.name}</Link></li>
            ))}
            <li><Link to="/connect/partners">Join as a partner</Link></li>
          </ul>
          <ul>
            <li className="foot-h">Customers</li>
            <li><Link to="/book">Book a service</Link></li>
            <li><Link to="/requests">My requests</Link></li>
            <li><Link to="/plan">Business plan</Link></li>
            <li><Link to="/faq">Questions and answers</Link></li>
          </ul>
          <ul>
            <li className="foot-h">Company</li>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/policies">Privacy and terms</Link></li>
            <li><Link to="/credits">Photo credits</Link></li>
          </ul>
          <p className="foot-note">
            VoltSun is a proposed business. Prices are planning figures, stations and
            technicians shown are samples, and {online ? 'requests reach our student team, who cannot carry out paid work yet.' : 'bookings made here are not sent to a live team yet.'}{' '}
            <Link to="/team">Team login</Link>
          </p>
        </div>
      </footer>}
      {contact.whatsapp && (
        <a className="wa" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a>
      )}
    </>
  )
}
