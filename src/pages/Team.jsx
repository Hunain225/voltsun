import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'
import Logo from '../components/Logo.jsx'
import '../dash.css'
import { byId, services } from '../data.js'
import { getDb, online } from '../db.js'
import { readPin } from '../partners.js'
import Targets from '../components/Targets.jsx'

// Practice rows from supabase/demo-data.sql
const isDemo = (r) => r.id.startsWith('VS-DEMO')

// Statuses the team can set, by kind of request, in the order they happen
const steps = {
  booking: ['Pending', 'Confirmed', 'Done', 'Cancelled'],
  // Listed = on the website; Verified = documents and a visit checked (supabase/ev-connect.sql)
  partner: ['Pending', 'Listed', 'Verified', 'Rejected'],
  report: ['Received', 'Done'],
  contact: ['Received', 'Done'],
}
// The normal path shown as a progress line; the last status of each list above is a way out
const path = { booking: ['Pending', 'Confirmed', 'Done'], partner: ['Pending', 'Listed', 'Verified'], report: ['Received', 'Done'], contact: ['Received', 'Done'] }
// One-click next steps: [button text, new status, main button?]
const next = {
  Pending: [['Confirm booking', 'Confirmed', true], ['Cancel', 'Cancelled']],
  Confirmed: [['Mark as done', 'Done', true], ['Cancel', 'Cancelled']],
  Received: [['Mark as done', 'Done', true]],
}
// Partner applications. Waiting for review and Approved are the names used before ev-connect.sql.
const toList = [['List on the website', 'Listed', true], ['Reject', 'Rejected']]
const toVerify = [['Mark as verified', 'Verified', true], ['Reject', 'Rejected']]
const partnerNext = { Pending: toList, 'Waiting for review': toList, Listed: toVerify }
// Partners from the Work with VoltSun page (installers, suppliers, agents...) are simply approved or not
const evTypes = ['station', 'tech', 'technician', 'mobile']
const isEv = (r) => r.kind === 'partner' && evTypes.includes(r.details?.partner)
const general = (r) => r.kind === 'partner' && !isEv(r)
const generalSteps = ['Pending', 'Approved', 'Rejected']
const generalNext = { Pending: [['Approve partner', 'Approved', true], ['Reject', 'Rejected']] }
const stepsFor = (r) => (general(r) ? generalSteps : steps[r.kind])
const pathFor = (r) => (general(r) ? ['Pending', 'Approved'] : path[r.kind])
const nextFor = (r) => (general(r) ? generalNext[r.status] : r.kind === 'partner' ? partnerNext[r.status] : next[r.status])
const starText = (n) => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n)
const kindName = { booking: 'Booking', partner: 'Partner application', report: 'Station report', contact: 'Message' }
const kinds = [['all', 'Everything'], ['booking', 'Bookings'], ['partner', 'New partners'], ['report', 'Station reports'], ['contact', 'Questions']]
// Kinds each service can receive. Every service gets partner applications; EV Connect also gets station reports.
const kindsFor = (svc) => (svc === 'connect' ? ['booking', 'partner', 'report', 'contact'] : svc && svc !== 'all' && svc !== 'none' ? ['booking', 'partner', 'contact'] : null)
const groups = [
  ['open', 'Open', ['Pending', 'Waiting for review', 'Received', 'Confirmed', 'Listed']],
  ['waiting', 'Needs reply', ['Pending', 'Waiting for review', 'Received']],
  ['confirmed', 'Confirmed', ['Confirmed']],
  ['finished', 'Done', ['Done', 'Verified', 'Approved']],
  ['stopped', 'Cancelled', ['Cancelled', 'Rejected']],
  ['all', 'All', null],
]
const groupOf = Object.fromEntries(groups.map((g) => [g[0], g]))
const waitingSet = groupOf.waiting[2]
const tone = { Pending: 'busy', 'Waiting for review': 'busy', Received: 'busy', Confirmed: 'info', Listed: 'info', Approved: 'free', Verified: 'free', Done: 'free', Cancelled: 'off', Rejected: 'off' }
const tabs = [['all', 'All services'], ...services.map((s) => [s.id, s.short]), ['none', 'General messages']]
const svcOf = (r) => r.service ?? 'none'

const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const ago = (t) => {
  const m = Math.round((Date.now() - new Date(t)) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} h ago`
  return `${Math.round(m / 1440)} d ago`
}
const day = (r) => r.details?.date && new Date(r.details.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const pretty = (p) => (p ? `${p.slice(0, 4)} ${p.slice(4)}` : '')
const initials = (n = '') => n.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

// Messages are a title line, then "Label: value" lines, then any free text
const shownAbove = ['Service', 'Name', 'Mobile', 'Area', 'From', 'Contact person', 'City and area', 'Type', 'Topic']
const parse = (msg = '') => {
  const [, ...lines] = msg.split('\n')
  const facts = [], text = []
  for (const l of lines) {
    const m = l.match(/^([^:]{1,40}): (.+)$/)
    if (m && !text.length) { if (!shownAbove.includes(m[1])) facts.push([m[1], m[2]]) }
    else if (l.trim() || text.length) text.push(l)
  }
  return { facts, text: text.join('\n').trim() }
}

const waText = (r, status, reply) => {
  const hi = `Assalam o Alaikum${r.name ? ` ${r.name}` : ''}, this is VoltSun about your request ${r.id} (${r.label ?? r.kind}).`
  const line = {
    Confirmed: 'It is confirmed.',
    Done: 'It is complete. Thank you for choosing VoltSun. You can rate it from 1 to 5 under My requests on our website.',
    Listed: 'Your business is now listed on the EV Connect page. Next we check your documents and visit, so you can be marked verified.',
    Verified: 'Your documents and visit are checked, and your listing on EV Connect is now marked verified.',
    Approved: 'Your partner application is approved. We will call you to agree the details in writing.',
    Rejected: 'We could not list your business this time.',
    Cancelled: 'It has been cancelled.',
  }[status] ?? ''
  return [hi, line, reply].filter(Boolean).join(' ')
}
const wa = (phone, text) => `https://wa.me/92${phone.slice(1)}?text=${encodeURIComponent(text)}`

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
function exportCsv(rows) {
  const cols = [['id', 'ID'], ['created_at', 'Received'], ['service', 'Service'], ['kind', 'Kind'], ['label', 'Request'], ['status', 'Status'], ['name', 'Name'], ['phone', 'Mobile'], ['area', 'Area'], ['reply', 'Reply to customer'], ['team_note', 'Team note'], ['handled_by', 'Last changed by'], ['message', 'Full request']]
  const lines = [cols.map((c) => csvCell(c[1])).join(','), ...rows.map((r) => cols.map(([k]) => csvCell(k === 'service' ? byId[r[k]]?.short ?? 'General' : r[k])).join(','))]
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `voltsun-requests-${new Date().toISOString().slice(0, 10)}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

const Mark = () => <Logo size={34} />

// A password box with a button to show or hide what was typed
function PasswordField({ label, value, onChange, auto = 'current-password', min }) {
  const [show, setShow] = useState(false)
  return (
    <label><span>{label}</span>
      <span className="pass-box">
        <input type={show ? 'text' : 'password'} required minLength={min} autoComplete={auto} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="pass-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
          <Icon name={show ? 'eyeOff' : 'eye'} size={19} />
        </button>
      </span>
    </label>
  )
}

function Login({ onIn }) {
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault()
    setBusy(true)
    const db = await getDb()
    const { data, error } = await db.auth.signInWithPassword({ email: email.trim(), password: pass })
    setBusy(false)
    if (error) return setErr(/fetch|network/i.test(error.message) ? 'No internet connection, or the server could not be reached.' : 'Wrong email or password. Check both and try again.')
    onIn(data.session)
  }
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand"><Mark /><span>VoltSun <b>Team</b></span></div>
        <h1>Sign in to the dashboard</h1>
        <p>For VoltSun team members. Use the email and password the project lead gave you.</p>
        <form onSubmit={go}>
          <label><span>Email</span><input type="email" required autoComplete="username" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <PasswordField label="Password" value={pass} onChange={setPass} />
          {err && <p className="form-error" role="alert">{err}</p>}
          <button className="btn btn-lg" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-note">No account? Ask the project lead. There is no public sign-up.</p>
      </div>
      <Link className="auth-back" to="/">← Back to the website</Link>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div>
        {children}
      </div>
    </div>
  )
}

// Members get a first password from the project lead and set their own here
function NewPassword({ onDone }) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault()
    if (a !== b) return setMsg({ bad: true, text: 'The two passwords are not the same.' })
    setBusy(true)
    const db = await getDb()
    const { error } = await db.auth.updateUser({ password: a })
    setBusy(false)
    if (error) return setMsg({ bad: true, text: /same|different/i.test(error.message) ? 'That is your current password. Choose a new one.' : /weak|short|least/i.test(error.message) ? 'Too easy to guess. Use at least 8 characters.' : 'Could not change it. Please try again.' })
    setA(''); setB('')
    setMsg({ text: 'Your password is changed. Use the new one next time you sign in.' })
  }
  return (
    <form className="team-pass" onSubmit={go}>
      <p className="muted">Choose a password only you know. At least 8 characters.</p>
      <PasswordField label="New password" value={a} onChange={setA} auto="new-password" min="8" />
      <PasswordField label="Type it again" value={b} onChange={setB} auto="new-password" min="8" />
      {msg && <p className={msg.bad ? 'form-error' : 'notice'} role="status">{msg.text}</p>}
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onDone}>Close</button>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
      </div>
    </form>
  )
}

function Help() {
  return (
    <ol className="help-steps">
      <li><b>Your requests are on the left.</b> Each member sees the service they look after, plus general messages that belong to no service. The number shows requests that still need a reply.</li>
      <li><b>Click a request</b> to open it on the right, with the customer, the details and what to do next.</li>
      <li><b>Use the big button</b> to move it on: Confirm booking, Mark as done, Approve partner, or for EV Connect partners List on the website, then Mark as verified once documents and a visit are checked. The customer sees the new status straight away in My requests.</li>
      <li><b>Write a reply to the customer</b> if they need to know something, such as a visit time. The <b>team note</b> is only for the team.</li>
      <li><b>Call or WhatsApp</b> from the request. The WhatsApp message is already written for you.</li>
      <li><b>Download</b> saves the list you see as a file for Excel or Google Sheets.</li>
      <li><b>Delete</b> only tests and spam. Mark real requests Done or Cancelled so the record stays.</li>
      <li><b>Adding a member:</b> in Supabase open Authentication, Users, Add user and tick Auto Confirm. Then run in the SQL Editor:
        <code>insert into public.team (email, name, service) values ('their@email.com', 'Name', 'charge');</code>
        To let someone see every service: <code>update public.team set admin = true where email = 'their@email.com';</code></li>
    </ol>
  )
}

function Progress({ r }) {
  const line = pathFor(r) ?? [r.status]
  const at = line.indexOf(r.status)
  const out = at < 0
  return (
    <ol className={`progress ${out ? 'is-out' : ''}`}>
      {line.map((s, i) => <li key={s} className={!out && i <= at ? 'done' : ''}><i>{!out && i < at ? <Icon name="check" size={14} /> : i + 1}</i>{s}</li>)}
      {out && <li className="stop"><i><Icon name="close" size={14} /></i>{r.status}</li>}
    </ol>
  )
}

// Where a station shows on the public Connect map
function PinEdit({ r, onSave }) {
  const has = readPin(`${r.details.lat}, ${r.details.lng}`)
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const put = async (p) => {
    setBusy(true)
    const d = { ...r.details }
    if (p) Object.assign(d, p)
    else { delete d.lat; delete d.lng }
    await onSave(r.id, { details: d })
    setBusy(false)
  }
  const submit = (e) => {
    e.preventDefault()
    const p = readPin(text)
    if (!p) return setErr('Could not read a place in Pakistan from that. Paste numbers like 24.8607, 67.0011 or a full Google Maps link.')
    setErr('')
    put(p)
  }
  return (
    <section className="d-sec">
      <h3>Map pin</h3>
      {has
        ? <p className="pin-now"><Icon name="pin" size={16} />On the map at <a href={`https://www.google.com/maps/search/?api=1&query=${has.lat},${has.lng}`} target="_blank" rel="noreferrer">{has.lat}, {has.lng}</a><button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => put(null)}>Remove pin</button></p>
        : <p className="muted">No pin yet. The station is listed, but drivers cannot see it on the map.</p>}
      <form className="pin-form" onSubmit={submit}>
        <input aria-label="Map pin" value={text} placeholder="24.8607, 67.0011 or a Google Maps link" onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-sm" disabled={busy || !text.trim()}>{busy ? 'Saving…' : has ? 'Move pin' : 'Save pin'}</button>
      </form>
      {err && <p className="form-error" role="alert">{err}</p>}
      <p className="d-hint">In Google Maps, right-click the station and click the numbers at the top to copy them. Short share links (maps.app.goo.gl) do not hold the place, so paste the numbers instead.</p>
    </section>
  )
}

function Detail({ r, replies, onSave, onDelete, onClose }) {
  const [status, setStatus] = useState(r.status)
  const [reply, setReply] = useState(r.reply ?? '')
  const [note, setNote] = useState(r.team_note ?? '')
  const [busy, setBusy] = useState('')
  const [docs, setDocs] = useState(null)
  const changed = status !== r.status || note !== (r.team_note ?? '') || reply !== (r.reply ?? '')
  const { facts, text } = useMemo(() => parse(r.message), [r.message])
  const svc = byId[r.service]

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && !document.querySelector('.modal') && onClose()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [onClose])

  const save = async (to = status) => {
    setBusy(to)
    const more = { status: to, team_note: note.trim() || null }
    if (replies) more.reply = reply.trim() || null
    await onSave(r.id, more)
    setBusy('')
  }
  const open = async () => {
    const db = await getDb()
    setDocs(await Promise.all(r.files.map(async (p) => {
      const { data } = await db.storage.from('partner-docs').createSignedUrl(p, 600)
      return [p.split('/').pop().replace(/^[a-z0-9]+-/, ''), data?.signedUrl]
    })))
  }

  return (
    <>
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" aria-label={`Request ${r.id}`}>
        <header className="drawer-head">
          <div>
            <div className="tags">
              <em className={`badge ${tone[r.status] ?? ''}`}>{r.status}</em>
              <span className="svc-tag" data-svc={r.service ?? 'none'}><Icon name={r.service ?? 'none'} size={14} />{svc?.short ?? 'General'}</span>
              <span className="kind-tag">{kindName[r.kind]}</span>
              {isDemo(r) && <span className="demo-tag">Demo</span>}
            </div>
            {isDemo(r) && <p className="d-hint">Practice data, not a real customer. Change the status, write a reply or a note to practise.</p>}
            <h2>{r.label ?? svc?.name ?? r.kind}</h2>
            <p>{r.id} · received {when(r.created_at)}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close request"><Icon name="close" /></button>
        </header>

        <div className="drawer-body">
          <Progress r={r} />
          {isEv(r) && (
            <p className="d-hint">
              {r.status === 'Verified'
                ? <><b>Verified on the Connect page</b> as {r.details?.biz || 'this business'}. Drivers see the Verified mark.</>
                : r.status === 'Listed'
                  ? <><b>Listed on the Connect page</b> as {r.details?.biz || 'this business'}, marked “Listed, not yet verified”. Mark it verified after you have checked the documents and visited.</>
                  : <><b>Listing puts {r.details?.biz || 'this partner'} on the Connect page</b>, marked “Listed, not yet verified”.</>}
              {' '}Only business details are shown; the phone number, email and documents stay private. Change the status to Rejected to take it off.
              {' '}<a href="/connect" target="_blank" rel="noreferrer">Open the Connect page</a>
            </p>
          )}

          {r.details?.rating > 0 && (
            <section className="d-sec">
              <h3>Customer rating</h3>
              <p className="d-rating"><b aria-label={`${r.details.rating} out of 5`}>{starText(r.details.rating)}</b> {r.details.rating} out of 5</p>
              {r.details.feedback && <blockquote className="d-msg">{r.details.feedback}</blockquote>}
            </section>
          )}

          {nextFor(r) && (
            <section className="d-sec">
              <h3>Next step</h3>
              <div className="d-actions">
                {nextFor(r).filter(([, to]) => stepsFor(r)?.includes(to)).map(([label, to, main]) => (
                  <button key={to} type="button" className={`btn ${main ? '' : 'btn-ghost'}`} disabled={!!busy} onClick={() => { setStatus(to); save(to) }}>
                    {main && <Icon name="check" size={18} />}{busy === to ? 'Saving…' : label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {r.kind === 'partner' && r.details?.partner === 'station' && <PinEdit r={r} onSave={onSave} />}
          {(r.name || r.phone) && (
            <section className="d-sec">
              <h3>Customer</h3>
              <div className="person">
                <span className="avatar">{initials(r.name)}</span>
                <div>
                  <strong>{r.name || 'No name given'}</strong>
                  {r.phone && <span>{pretty(r.phone)}</span>}
                  {r.area && <span><Icon name="pin" size={14} />{r.area}</span>}
                </div>
              </div>
              {r.phone && isDemo(r) && <p className="d-hint">Call and WhatsApp are off for demo rows: the number is made up and could belong to a real person.</p>}
              {r.phone && !isDemo(r) && (
                <div className="d-actions">
                  <a className="btn btn-ghost" href={`tel:${r.phone}`}><Icon name="phone" size={18} />Call</a>
                  <a className="btn btn-ghost" href={wa(r.phone, waText(r, status, reply.trim()))} target="_blank" rel="noreferrer"><Icon name="chat" size={18} />WhatsApp</a>
                </div>
              )}
            </section>
          )}

          <section className="d-sec">
            <h3>Request details</h3>
            {day(r) && <p className="d-when"><Icon name="calendar" size={18} /><span>Requested for <b>{day(r)}</b>{r.details.slot && `, ${r.details.slot}`}{r.details.time && `, ${r.details.time}`}</span></p>}
            {facts.length > 0 && <dl className="facts-list">{facts.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {text && <blockquote className="d-msg">{text}</blockquote>}
            {r.files?.length > 0 && (
              docs
                ? <ul className="d-docs">{docs.map(([n, u]) => <li key={n}><Icon name="doc" size={18} />{u ? <a href={u} target="_blank" rel="noreferrer">{n}</a> : `${n} (could not open)`}</li>)}</ul>
                : <button type="button" className="btn btn-ghost btn-sm" onClick={open}><Icon name="doc" size={16} />Open {r.files.length} document{r.files.length > 1 ? 's' : ''}</button>
            )}
          </section>

          <section className="d-sec">
            <h3>Reply and notes</h3>
            <div className="team-edit">
              {replies && <label><span>Reply to the customer <small>They see this with the status</small></span>
                <textarea rows="3" maxLength="1000" value={reply} placeholder="For example: Our team will reach you at 10 am on Saturday." onChange={(e) => setReply(e.target.value)} /></label>}
              <label><span>Team note <small>Only the team sees this</small></span>
                <input maxLength="1000" value={note} onChange={(e) => setNote(e.target.value)} /></label>
              <label><span>Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>{(stepsFor(r)?.includes(r.status) ? stepsFor(r) : [r.status, ...(stepsFor(r) ?? [])]).map((s) => <option key={s}>{s}</option>)}</select>
              </label>
            </div>
          </section>

          <p className="d-meta"><Icon name="clock" size={15} />{r.handled_by ? `Last change by ${r.handled_by}, ${ago(r.updated_at).toLowerCase()}` : 'Not changed by the team yet'}</p>
        </div>

        <footer className="drawer-foot">
          <button type="button" className="link danger" disabled={!!busy} onClick={() => onDelete(r)}><Icon name="trash" size={16} />Delete</button>
          <button type="button" className="btn" disabled={!changed || !!busy} onClick={() => save()}>{busy && busy === status ? 'Saving…' : 'Save changes'}</button>
        </footer>
      </aside>
    </>
  )
}

const SEEN = 'voltsun-team-seen'

export default function Team() {
  const [session, setSession] = useState(undefined)
  const [me, setMe] = useState(null)
  const [replies, setReplies] = useState(true)
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [tab, setTab] = useState(null)
  const [kind, setKind] = useState('all')
  const [group, setGroup] = useState('open')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(null)
  const [pick, setPick] = useState(null)
  const [modal, setModal] = useState('')
  const [seen] = useState(() => Number(localStorage.getItem(SEEN)) || Date.now())
  const [live, setLive] = useState(false)
  const [missing, setMissing] = useState(false)
  const [page, setPage] = useState('requests')

  useEffect(() => {
    if (!online) return
    let sub
    getDb().then((db) => {
      db.auth.getSession().then(({ data }) => setSession(data.session))
      sub = db.auth.onAuthStateChange((_, s) => setSession(s)).data.subscription
    })
    return () => sub?.unsubscribe()
  }, [])

  const refresh = useCallback(async () => {
    setBusy(true)
    const db = await getDb()
    const [{ data, error }, who] = await Promise.all([
      db.from('requests').select('*').order('created_at', { ascending: false }).limit(1000),
      db.rpc('team_me'),
    ])
    setBusy(false)
    if (error) return setErr(`Could not load requests (${error.message}). Check your connection and press Refresh.`)
    let mine = who.data?.[0] ?? null
    if (who.error) {
      // Older database without team_me: check membership the old way and hide replies
      setReplies(false)
      const t = await db.rpc('is_team')
      mine = t.data ? { email: '', name: null, service: null, admin: true } : null
    } else setReplies(true)
    // The database already hides other services from members; this keeps the screen in step
    const all = !mine?.service || mine.admin
    setMe(mine ? { ...mine, all } : null)
    setErr('')
    setMissing(!mine)
    setRows(mine ? data.filter((r) => all || !r.service || r.service === mine.service) : [])
    setLoaded(new Date())
    setTab((t) => (all ? t ?? 'all' : mine?.service ?? 'all'))
  }, [])

  useEffect(() => { if (session) refresh() }, [session, refresh])

  // Live updates: the database tells the page about new and changed requests straight away.
  // It only sends rows this member is allowed to see.
  useEffect(() => {
    if (!session) return
    let ch, t
    let stop = false
    getDb().then((db) => {
      if (stop) return
      ch = db.channel('requests-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, (p) => {
          clearTimeout(t)
          t = setTimeout(refresh, 300)
          if (p.eventType === 'INSERT') setToast(`New ${(kindName[p.new.kind] ?? 'request').toLowerCase()}: ${p.new.label ?? p.new.id}`)
        })
        .subscribe((state) => setLive(state === 'SUBSCRIBED'))
    })
    return () => { stop = true; clearTimeout(t); ch?.unsubscribe(); setLive(false) }
  }, [session, refresh])

  // Check for new requests every minute while the page is open
  useEffect(() => {
    if (!session) return
    const tick = () => document.visibilityState === 'visible' && refresh()
    const t = setInterval(tick, 60000)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick) }
  }, [session, refresh])

  // Remember when this member last looked, so newer requests are marked New next time
  useEffect(() => {
    if (!loaded) return
    const mark = () => localStorage.setItem(SEEN, String(Date.now()))
    addEventListener('pagehide', mark)
    return () => { mark(); removeEventListener('pagehide', mark) }
  }, [loaded])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const saveRow = async (id, more) => {
    const db = await getDb()
    const { data, error } = await db.from('requests').update(more).eq('id', id).select().single()
    if (error) return setErr('Could not save that change. Please try again.')
    setErr('')
    setToast(more.status ? `Saved. ${id} is now ${data.status}.` : 'Map pin saved.')
    setRows((all) => all.map((r) => (r.id === id ? data : r)))
  }

  const deleteRow = async (r) => {
    if (!confirm(`Delete ${r.id} (${r.label ?? r.kind}) for good? Use this only for tests and spam.`)) return
    const db = await getDb()
    if (r.files?.length) await db.storage.from('partner-docs').remove(r.files)
    const { data, error } = await db.from('requests').delete().eq('id', r.id).select('id')
    if (error || !data?.length) return setErr('Could not delete it. Run the latest supabase/schema.sql, then try again.')
    setErr('')
    setPick(null)
    setRows((all) => all.filter((x) => x.id !== r.id))
    setToast(`${r.id} deleted.`)
  }

  const signOut = async () => {
    const db = await getDb()
    await db.auth.signOut()
    setRows([]); setMe(null); setTab(null); setPick(null); setMissing(false)
  }

  const inTab = useMemo(() => rows.filter((r) => !tab || tab === 'all' || svcOf(r) === tab), [rows, tab])
  const inKind = useMemo(() => inTab.filter((r) => kind === 'all' || r.kind === kind), [inTab, kind])
  const inGroup = useMemo(() => inTab.filter((r) => !groupOf[group][2] || groupOf[group][2].includes(r.status)), [inTab, group])
  const shown = useMemo(() => {
    const words = q.trim().toLowerCase()
    const set = groupOf[group][2]
    const list = inKind.filter((r) => (!set || set.includes(r.status))
      && (!words || [r.id, r.name, r.phone, r.area, r.label, r.message].some((x) => x?.toLowerCase().includes(words))))
    if (sort === 'old') return [...list].reverse()
    if (sort === 'visit') return [...list].sort((a, b) => (a.details?.date ?? '9999').localeCompare(b.details?.date ?? '9999'))
    return list
  }, [inKind, group, q, sort])
  const current = rows.find((r) => r.id === pick)
  const waitingAll = rows.filter((r) => waitingSet.includes(r.status)).length
  useEffect(() => {
    if (!session) return
    document.title = `${waitingAll ? `(${waitingAll}) ` : ''}Team | VoltSun`
  }, [session, waitingAll])

  if (!online) {
    return (
      <div className="auth"><div className="auth-card">
        <div className="auth-brand"><Mark /><span>VoltSun <b>Team</b></span></div>
        <h1>Dashboard not connected</h1>
        <p>The database is not set up for this copy of the website, so there is nothing to manage here.</p>
      </div></div>
    )
  }
  if (session === undefined) return <div className="auth"><p className="muted">Loading…</p></div>
  if (session === null) return <Login onIn={setSession} />

  if (missing) {
    return (
      <div className="auth"><div className="auth-card">
        <div className="auth-brand"><Mark /><span>VoltSun <b>Team</b></span></div>
        <h1>This login is not on the team list</h1>
        <p>You are signed in as <strong>{session.user.email}</strong>, but that email is not in the team table, so the database shows you no requests.</p>
        <p>Ask the project lead to add this exact email in Supabase, in the SQL Editor:</p>
        <code className="auth-code">{`insert into public.team (email, name, service) values ('${session.user.email}', 'Your name', 'connect');`}</code>
        <p className="muted">Use install, care, charge or connect for the service. Then press Try again.</p>
        <div className="actions">
          <button type="button" className="btn" onClick={refresh}>Try again</button>
          <button type="button" className="btn btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </div></div>
    )
  }

  const count = (list, set) => list.filter((r) => set.includes(r.status)).length
  const week = Date.now() - 7 * 864e5
  const kpis = [
    ['waiting', 'Need a reply', count(inTab, waitingSet), 'busy', 'inbox'],
    ['confirmed', 'Confirmed, to do', count(inTab, ['Confirmed']), 'info', 'calendar'],
    ['finished', 'Done or verified', count(inTab, groupOf.finished[2]), 'free', 'check'],
    ['all', 'New this week', inTab.filter((r) => new Date(r.created_at) > week).length, '', 'clock'],
  ]
  const tabName = tab === 'all' || !tab ? 'All requests' : tab === 'none' ? 'General messages' : byId[tab]?.name
  const who = me?.name || session.user.email
  const myTabs = me?.all ? tabs : tabs.filter(([id]) => id === me?.service || id === 'none')
  const kindIds = kindsFor(tab) ?? kinds.slice(1).map(([id]) => id)
  const myKinds = kinds.filter(([id]) => id === 'all' || kindIds.includes(id) || inTab.some((r) => r.kind === id))

  return (
    <div className="dash">
      <aside className="dash-side">
        <Link to="/" className="dash-brand"><Mark /><span>VoltSun <b>Team</b></span></Link>
        <div className="dash-user">
          <span className="avatar">{initials(who)}</span>
          <div><strong>{who}</strong><span>{me?.all ? (me?.service ? `Admin, leads ${byId[me.service]?.short}` : 'Admin, all services') : `${byId[me?.service]?.short ?? ''} team`}</span><span className="dash-email" title={session.user.email}>{session.user.email}</span></div>
        </div>
        <p className="side-label">Requests</p>
        <nav className="side-nav" aria-label="Service">
          {myTabs.map(([id, label]) => {
            const n = count(rows.filter((r) => id === 'all' || svcOf(r) === id), waitingSet)
            return (
              <button key={id} type="button" aria-pressed={page === 'requests' && (tab ?? 'all') === id} onClick={() => { setTab(id); setPick(null); setPage('requests') }}>
                <Icon name={id} size={18} />
                <span>{label}{me?.all && me?.service === id && <small>Yours</small>}</span>
                {n > 0 && <b className="count" title={`${n} need a reply`}>{n}</b>}
              </button>
            )
          })}
        </nav>
        <p className="side-label">Plan</p>
        <nav className="side-nav" aria-label="Plan">
          <button type="button" aria-pressed={page === 'targets'} onClick={() => { setPage('targets'); setPick(null) }}>
            <Icon name="chart" size={18} /><span>{me?.all ? 'Targets' : 'My targets'}</span>
          </button>
        </nav>
        <div className="side-foot">
          <button type="button" onClick={() => setModal('help')}><Icon name="help" size={18} />How it works</button>
          <button type="button" onClick={() => setModal('pass')}><Icon name="key" size={18} />Change password</button>
          <button type="button" onClick={signOut}><Icon name="out" size={18} />Sign out</button>
        </div>
      </aside>

      <section className="dash-main">
        <header className="dash-head">
          <div>
            <h1>{page === 'targets' ? (me?.all ? 'Targets and progress' : 'My targets') : tabName}</h1>
            <p>{loaded
              ? <>{live ? <span className="live-dot">Live</span> : null}{live ? 'New requests appear here the moment they arrive.' : `Updated ${loaded.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })}. New requests appear by themselves every minute.`}{!me?.all && me?.service ? ` You see ${byId[me.service]?.name} and general messages.` : ''}</>
              : 'Loading…'}</p>
          </div>
          <div className="dash-head-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={refresh} disabled={busy}><Icon name="refresh" size={16} />{busy ? 'Loading…' : 'Refresh'}</button>
            {page === 'requests' && <button type="button" className="btn btn-ghost btn-sm" onClick={() => exportCsv(shown)} disabled={!shown.length}><Icon name="download" size={16} />Download</button>}
          </div>
        </header>

        {page === 'targets'
          ? <Targets rows={rows} allowed={me?.all ? ['install', 'care', 'charge', 'connect'] : [me?.service].filter(Boolean)} start={me?.service} who={me?.name || session.user.email} />
          : <>
        {!replies && me && <p className="notice">Your database is on an older version. Run the latest <code>supabase/schema.sql</code> in Supabase to turn on replies to customers, member names and deleting.</p>}
        {err && <p className="form-error" role="alert">{err}</p>}

        <div className="kpis">
          {kpis.map(([g, label, n, t, icon]) => (
            <button key={g} type="button" className={`kpi ${t}`} aria-pressed={group === g} onClick={() => setGroup(g)}>
              <span className="kpi-icon"><Icon name={icon} size={20} /></span>
              <b>{n}</b><span>{label}</span>
            </button>
          ))}
        </div>

        <div className="panel">
          <div className="kind-tabs" role="group" aria-label="Type of request">
            {myKinds.map(([id, label]) => {
              const n = id === 'all' ? inGroup.length : inGroup.filter((r) => r.kind === id).length
              return <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}<span>{n}</span></button>
            })}
          </div>
          <div className="toolbar">
            <div className="pills" role="group" aria-label="Status">
              {groups.map(([id, label, set]) => (
                <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
                  {label}<span>{set ? count(inKind, set) : inKind.length}</span>
                </button>
              ))}
            </div>
            <div className="tools">
              <label className="search"><Icon name="search" size={18} /><span className="vh">Search</span>
                <input type="search" placeholder="Search name, mobile or ID" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <label><span className="vh">Order</span><select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest first</option><option value="old">Oldest first</option><option value="visit">By requested date</option>
              </select></label>
            </div>
          </div>

          {shown.length === 0
            ? (
              <div className="empty">
                <span><Icon name="inbox" size={28} /></span>
                <strong>{rows.length ? 'Nothing here' : 'No requests yet'}</strong>
                <p>{rows.length ? 'Nothing matches this service, status and search. Try All in the status bar.' : 'Requests appear here as soon as a customer sends one.'}</p>
              </div>
            )
            : (
              <table className="req-table">
                <thead><tr><th>Status</th><th>Customer</th><th>Request</th><th>Requested for</th><th>Received</th></tr></thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id} className={`${pick === r.id ? 'on' : ''} ${waitingSet.includes(r.status) ? 'is-waiting' : ''}`} onClick={() => setPick(r.id)}>
                      <td data-label="Status"><em className={`badge ${tone[r.status] ?? ''}`}>{r.status}</em></td>
                      <td data-label="Customer">
                        <button type="button" className="row-open" onClick={(e) => { e.stopPropagation(); setPick(r.id) }}>
                          <span className="avatar sm">{initials(r.name ?? r.kind)}</span>
                          <span><strong>{r.name || kindName[r.kind]}</strong><small>{[r.area, pretty(r.phone)].filter(Boolean).join(' · ') || 'No contact details'}</small></span>
                        </button>
                      </td>
                      <td data-label="Request">
                        <span className="req-what">
                          <span className="svc-dot" data-svc={r.service ?? 'none'}><Icon name={r.service ?? 'none'} size={14} /></span>
                          <span><b>{r.label ?? kindName[r.kind]}</b><small>{r.id}</small></span>
                          {new Date(r.created_at) > seen && <span className="new-tag">New</span>}
                          {isDemo(r) && <span className="demo-tag" title="Practice data, not a real customer">Demo</span>}
                        </span>
                      </td>
                      <td data-label="Requested for">{day(r) ?? <span className="muted">Any day</span>}</td>
                      <td data-label="Received" title={when(r.created_at)}>{ago(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          {shown.length > 0 && <p className="table-foot">{shown.length} of {inTab.length} requests in {tabName === 'All requests' ? 'all services' : tabName}. Click a request to open it.</p>}
        </div>
        </>}
      </section>

      {current && <Detail key={current.id + current.updated_at} r={current} replies={replies} onSave={saveRow} onDelete={deleteRow} onClose={() => setPick(null)} />}
      {modal === 'pass' && <Modal title="Change your password" onClose={() => setModal('')}><NewPassword onDone={() => setModal('')} /></Modal>}
      {modal === 'help' && <Modal title="How the dashboard works" onClose={() => setModal('')}><Help /></Modal>}
      {toast && <p className="toast" role="status"><Icon name="check" size={18} />{toast}</p>}
    </div>
  )
}
