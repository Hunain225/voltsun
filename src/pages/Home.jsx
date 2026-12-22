import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import EnergyFlow from '../components/EnergyFlow.jsx'
import { Count, Photo } from '../components/Media.jsx'
import { byId, services } from '../data.js'

const needs = [
  ['I want solar on my roof', 'install', 'Site survey, written quotation, fitting and testing.'],
  ['My solar gives fewer units than before', 'care', 'Often it is dust. We wash the panels and check the wiring.'],
  ['My e-bike needs a charge away from home', 'charge', 'Park in a free bay, plug in, pay Rs 150.'],
  ['My EV is low and no station is close', 'connect', 'Ask for a partner to bring a mobile charge to you.'],
  ['My EV has a fault', 'connect', 'Get matched with a technician trained on EV systems.'],
]

const handoffs = [
  ['install', 'care', 'Every new system needs cleaning for 20 to 25 years, so each installation can start a care plan.'],
  ['care', 'charge', 'The same team keeps the station canopy clean, so the bays get the power they were designed for.'],
  ['charge', 'connect', 'Each solar station gets a listing on EV Connect, so riders can find it before they set out.'],
  ['connect', 'install', 'Drivers who pay for charging every week have a good reason to want solar at home.'],
]

const team = [
  ['Syed Umer Shah', 'install'],
  ['Hunain Naveed', 'care'],
  ['Hassam Ali', 'charge'],
  ['Ubaid Raza', 'connect'],
]

const doorPhotos = { install: 'install-lift', care: 'care-brush', charge: 'charge-canopy', connect: 'ev-pair' }

// Four photo panels. The open one widens to show the pages inside that service.
function Doors() {
  const [open, setOpen] = useState('install')
  return (
    <div className="doors">
      {services.map((s) => (
        <article
          key={s.id}
          className={open === s.id ? 'door-in open' : 'door-in'}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(s.id)}
        >
          <img src={`/photos/${doorPhotos[s.id]}.webp`} srcSet={`/photos/${doorPhotos[s.id]}-s.webp 640w, /photos/${doorPhotos[s.id]}.webp 1280w`} sizes="(max-width: 900px) 100vw, 640px" alt="" loading="lazy" />
          <h3><button type="button" aria-expanded={open === s.id} onClick={() => setOpen(s.id)}>{s.short}</button></h3>
          <div className="door-more" inert={open !== s.id}>
            <p>{s.line} <strong>{s.from}</strong></p>
            <ul>
              <li><Link className="btn btn-sm" to={s.path}>Open {s.short}</Link></li>
              {s.pages.map(([slug, label]) => <li key={slug}><Link to={`${s.path}/${slug}`}>{label}</Link></li>)}
            </ul>
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Home() {
  const [time, setTime] = useState('day')
  return (
    <>
      <section className="hero-photo hero-home" data-time={time}>
        <img src="/photos/install-roof.webp" srcSet="/photos/install-roof-s.webp 640w, /photos/install-roof.webp 1280w" sizes="100vw" alt="" fetchPriority="high" />
        <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Solar and EV services for Karachi</p>
          <h1>Solar, from your roof to your ride</h1>
          <p className="lede">
            VoltSun installs solar, keeps it clean, charges e-bikes with it and helps
            EV drivers find their next charge. Four services, one team.
          </p>
          <div className="actions">
            <Link className="btn btn-lg" to="/book">Book a service</Link>
            <a className="btn btn-lg btn-light" href="#services">Explore services</a>
          </div>
        </div>
        <EnergyFlow time={time} setTime={setTime} />
        </div>
      </section>

      <section className="svc-cards" id="services" aria-label="Our services">
        <div className="wrap">
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <Link to={s.path}>
                  <span className="svc-icon"><Icon name={s.id} size={24} /></span>
                  <strong>{s.name}</strong>
                  <span>{s.line}</span>
                  <em>{s.from}</em>
                  <span className="svc-go">Learn more <Icon name="arrow" size={16} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Step inside each service</h2>
          <p className="intro">Every service has its own idea, feasibility study and business plan.</p>
          <Doors />
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>What do you need today?</h2>
          <ul className="needs">
            {needs.map(([q, id, a]) => (
              <li key={q}>
                <Link to={byId[id].path}>
                  <span className="need-q">{q}</span>
                  <span className="need-a">{a}</span>
                  <span className="need-go">{byId[id].short}<span aria-hidden="true"> →</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band-ink">
        <div className="wrap gap-in">
          <div>
            <h2>Over 200 new systems for every certified installer</h2>
            <p>
              Pakistan had 689 certified solar installers by early 2025, and more than
              143,000 installations in the eight months before that. Each square is one
              system. The yellow one is the installer who has to look after them all.
            </p>
            <p className="src">Source: Payne Institute (2025), citing NEPRA data</p>
            <dl className="facts">
              <div><dt><Count to={17} post=" GW" /></dt><dd>of panels imported in 2024, double the year before <span className="src">Ember, 2025</span></dd></div>
              <div><dt>10 to 40%</dt><dd>of output lost on a soiled panel, light to heavy <span className="src">Ullah et al., 2019, Lahore</span></dd></div>
            </dl>
          </div>
          <div className="cells" role="img" aria-label="200 blue squares for installations and one yellow square for a certified installer">
            {[...Array(200)].map((_, i) => <i key={i} />)}
            <i className="one" />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Why four ventures work better as one</h2>
          <p className="intro">Each service brings the next one its customers.</p>
          <ul className="handoffs">
            {handoffs.map(([a, b, t]) => (
              <li key={a}>
                <h3>{byId[a].short} <span aria-hidden="true">→</span><span className="vh">leads to</span> {byId[b].short}</h3>
                <p>{t}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap with-photo flip">
          <div>
            <h2>Planned in Karachi, for streets like these</h2>
            <p>
              The sun here is strong, the air is dusty and the power goes off. That is why
              all four services begin with small pilots nearby before they grow.
            </p>
            <Link className="btn btn-ghost" to="/plan">See what we launch first</Link>
          </div>
          <Photo n="karachi-road" alt="A busy road in Karachi" />
        </div>
      </section>

      <section className="band" id="team">
        <div className="wrap">
          <h2>The team</h2>
          <p className="intro">
            We are BS Computer Science students at SMIU. Each of us planned one venture
            on our own, then we joined them into VoltSun.
          </p>
          <ul className="team">
            {team.map(([n, id]) => (
              <li key={n}>
                <strong>{n}</strong>
                <span>{byId[id].line}</span>
                {byId[id].pages.some(([p]) => p === 'plan')
                  ? <Link to={`${byId[id].path}/plan`}>Read the {byId[id].short} plan</Link>
                  : <Link to={byId[id].path}>See {byId[id].short}</Link>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
