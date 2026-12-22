import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { byId, services } from '../data.js'
import { getDb, online } from '../db.js'

// Statuses the team can set, by kind of request
const steps = {
  booking: ['Pending', 'Confirmed', 'Done', 'Cancelled'],
  partner: ['Waiting for review', 'Approved', 'Rejected'],
  report: ['Received', 'Done'],
  contact: ['Received', 'Done'],
}
// One-click next steps: [button text, new status, main button?]
const next = {
  Pending: [['Confirm', 'Confirmed', true], ['Cancel', 'Cancelled']],
  Confirmed: [['Mark done', 'Done', true], ['Cancel', 'Cancelled']],
  'Waiting for review': [['Approve', 'Approved', true], ['Reject', 'Rejected']],
  Received: [['Mark done', 'Done', true]],
}
const kinds = [['all', 'Everything'], ['booking', 'Bookings'], ['partner', 'Partners'], ['report', 'Reports'], ['contact', 'Messages']]
const groups = {
  open: ['Open', ['Pending', 'Waiting for review', 'Received', 'Confirmed']],
  waiting: ['Waiting for a reply', ['Pending', 'Waiting for review', 'Received']],
  confirmed: ['Confirmed', ['Confirmed']],
  finished: ['Done or approved', ['Done', 'Approved']],
  stopped: ['Cancelled or rejected', ['Cancelled', 'Rejected']],
  all: ['All statuses', null],
}
const waitingSet = groups.waiting[1]
const tone = { Pending: 'busy', 'Waiting for review': 'busy', Received: 'busy', Confirmed: 'free', Approved: 'free', Done: 'free', Cancelled: 'off', Rejected: 'off' }
const tabs = [['all', 'All services'], ...services.map((s) => [s.id, s.short]), ['none', 'General']]
const svcOf = (r) => r.service ?? 'none'

const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const ago = (t) => {
  const m = Math.round((Date.now() - new Date(t)) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} h ago`
  return `${Math.round(m / 1440)} d ago`
}
const visit = (r) => r.details?.date && new Date(r.details.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

// Messages are a title line, then "Label: value" lines, then any free text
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
  const line = { Confirmed: 'It is confirmed.', Done: 'It is complete. Thank you for choosing VoltSun.', Approved: 'Your application is approved.', Rejected: 'We could not approve your application this time.', Cancelled: 'It has been cancelled.' }[status] ?? ''
  return [hi, line, reply].filter(Boolean).join(' ')
}
const pretty = (p) => `${p.slice(0, 4)} ${p.slice(4)}`
// Shown already at the top of each request, so left out of the details box
const shownAbove = ['Service', 'Name', 'Mobile', 'Area', 'From', 'Contact person', 'City and area', 'Type']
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
    if (error) return setErr(/fetch|network/i.test(error.message) ? 'No internet connection, or the server could not be reached.' : 'Wrong email or password.')
    onIn(data.session)
  }
  return (
    <form className="team-login" onSubmit={go}>
      <div className="fields">
        <label className="full"><span>Email</span><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="full"><span>Password</span><input type="password" required autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} /></label>
      </div>
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      <p className="small-note">Team accounts are made by the project lead in Supabase. There is no public sign-up.</p>
    </form>
  )
}

function Row({ r, fresh, replies, onSave, onDelete }) {
  const [status, setStatus] = useState(r.status)
  const [reply, setReply] = useState(r.reply ?? '')
  const [note, setNote] = useState(r.team_note ?? '')
  const [busy, setBusy] = useState('')
  const [docs, setDocs] = useState(null)
  const changed = status !== r.status || note !== (r.team_note ?? '') || reply !== (r.reply ?? '')
  const { facts, text } = useMemo(() => parse(r.message), [r.message])
  const svc = byId[r.service]
  const day = visit(r)

  const save = async (to = status) => {
    setBusy(to)
    const more = { status: to, team_note: note.trim() || null }
    if (replies) more.reply = reply.trim() || null
    await onSave(r.id, more)
    setBusy('')
  }
  const open = async () => {
    const db = await getDb()
    const links = await Promise.all(r.files.map(async (p) => {
      const { data } = await db.storage.from('partner-docs').createSignedUrl(p, 600)
      return [p.split('/').pop().replace(/^[a-z0-9]+-/, ''), data?.signedUrl]
    }))
    setDocs(links)
  }

  return (
    <li className={`team-row ${waitingSet.includes(r.status) ? 'is-waiting' : ''}`}>
      <div className="team-top">
        <span>
          <span className="team-tags">
            <em className={`badge ${tone[r.status] ?? ''}`}>{r.status}</em>
            <span className="svc-tag" data-svc={r.service ?? 'none'}>{svc?.short ?? 'General'}</span>
            {fresh && <span className="new-tag">New</span>}
          </span>
          <strong>{r.label ?? svc?.name ?? r.kind}</strong>
          <small>{r.id} · received {ago(r.created_at)} ({when(r.created_at)}){r.handled_by && ` · last change by ${r.handled_by}, ${ago(r.updated_at)}`}</small>
        </span>
        {day && <span className="team-when"><small>Requested for</small><b>{day}</b>{r.details.slot && <small>{r.details.slot}</small>}{r.details.time && <small>{r.details.time}</small>}</span>}
      </div>

      {(r.name || r.phone) && (
        <p className="team-who">
          <span><b>{r.name || 'No name'}</b>{r.area && `, ${r.area}`}</span>
          {r.phone && <>
            <a className="btn btn-ghost btn-sm" href={`tel:${r.phone}`}>Call {pretty(r.phone)}</a>
            <a className="btn btn-ghost btn-sm" href={wa(r.phone, waText(r, status, reply.trim()))} target="_blank" rel="noreferrer">WhatsApp with a ready message</a>
          </>}
        </p>
      )}

      {facts.length > 0 && <dl className="team-facts">{facts.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {text && <p className="team-msg">{text}</p>}

      {r.files?.length > 0 && (
        docs
          ? <ul className="team-docs">{docs.map(([n, u]) => <li key={n}>{u ? <a href={u} target="_blank" rel="noreferrer">{n}</a> : `${n} (could not open)`}</li>)}</ul>
          : <button type="button" className="link" onClick={open}>Open {r.files.length} document{r.files.length > 1 ? 's' : ''}</button>
      )}

      {next[r.status] && (
        <div className="team-quick">
          {next[r.status].filter(([, to]) => steps[r.kind]?.includes(to)).map(([label, to, main]) => (
            <button key={to} type="button" className={`btn btn-sm ${main ? '' : 'btn-ghost'}`} disabled={!!busy} onClick={() => { setStatus(to); save(to) }}>{busy === to ? 'Saving…' : label}</button>
          ))}
        </div>
      )}

      <details className="team-more" open={!!(r.reply || r.team_note) || undefined}>
        <summary>Reply, note and status</summary>
        <div className="team-edit">
          {replies && <label className="whole"><span>Reply to the customer <small>(they see it in My requests)</small></span>
            <textarea rows="2" maxLength="1000" value={reply} placeholder="For example: Our team will reach you at 10 am on Saturday." onChange={(e) => setReply(e.target.value)} /></label>}
          <label className="whole"><span>Team note <small>(only the team sees this)</small></span>
            <input maxLength="1000" value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <label><span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>{(steps[r.kind] ?? [r.status]).map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <button type="button" className="btn btn-sm" disabled={!changed || !!busy} onClick={() => save()}>{busy && busy === status ? 'Saving…' : 'Save changes'}</button>
          <button type="button" className="link danger" disabled={!!busy} onClick={() => onDelete(r)}>Delete</button>
        </div>
      </details>
    </li>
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
      <h2>Change your password</h2>
      <div className="fields">
        <label><span>New password</span><input type="password" required minLength="8" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} /></label>
        <label><span>Type it again</span><input type="password" required minLength="8" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} /></label>
      </div>
      {msg && <p className={msg.bad ? 'form-error' : 'notice'} role="status">{msg.text}</p>}
      <div className="actions">
        <button className="btn btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onDone}>Close</button>
      </div>
    </form>
  )
}

const SEEN = 'voltsun-team-seen'

export default function Team() {
  const [session, setSession] = useState(undefined)
  const [me, setMe] = useState(null)
  const [replies, setReplies] = useState(true)
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  const [note, setNote] = useState('')
  const [tab, setTab] = useState(null)
  const [kind, setKind] = useState('all')
  const [group, setGroup] = useState('open')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(null)
  const [seen] = useState(() => Number(localStorage.getItem(SEEN)) || Date.now())
  const tabBar = useRef(null)
  const [pw, setPw] = useState(false)

  // On a phone the tabs scroll sideways: keep the chosen one in view
  useEffect(() => {
    const on = tabBar.current?.querySelector('[aria-pressed="true"]')
    if (on) tabBar.current.scrollLeft = on.offsetLeft - 16
  }, [tab])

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
    if (error) return setErr('Could not load requests. Check your connection and try again.')
    let mine = who.data?.[0] ?? null
    if (who.error) {
      // Older database without team_me: check membership the old way and hide replies
      setReplies(false)
      const t = await db.rpc('is_team')
      mine = t.data ? { email: '', name: null, service: null } : null
    } else setReplies(true)
    setMe(mine)
    setErr(mine ? '' : 'You are signed in, but your email is not on the team list yet, so no requests are shown. Ask the project lead to add it.')
    setRows(data)
    setLoaded(new Date())
    setTab((t) => t ?? mine?.service ?? 'all')
  }, [])

  useEffect(() => { if (session) refresh() }, [session, refresh])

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

  const saveRow = async (id, more) => {
    const db = await getDb()
    const { data, error } = await db.from('requests').update(more).eq('id', id).select().single()
    if (error) return setErr('Could not save that change. Please try again.')
    setErr('')
    setNote(`${id} saved: ${data.status}.`)
    setRows((all) => all.map((r) => (r.id === id ? data : r)))
  }

  const deleteRow = async (r) => {
    if (!confirm(`Delete ${r.id} (${r.label ?? r.kind}) for good? Use this only for tests and spam.`)) return
    const db = await getDb()
    if (r.files?.length) await db.storage.from('partner-docs').remove(r.files)
    const { data, error } = await db.from('requests').delete().eq('id', r.id).select('id')
    if (error || !data?.length) return setErr('Could not delete it. Run the latest supabase/schema.sql, then try again.')
    setErr('')
    setRows((all) => all.filter((x) => x.id !== r.id))
    setNote(`${r.id} deleted.`)
  }

  const signOut = async () => {
    const db = await getDb()
    await db.auth.signOut()
    setRows([]); setMe(null); setTab(null)
  }

  const inTab = useMemo(() => rows.filter((r) => !tab || tab === 'all' || svcOf(r) === tab), [rows, tab])
  const shown = useMemo(() => {
    const words = q.trim().toLowerCase()
    const list = inTab.filter((r) => (kind === 'all' || r.kind === kind)
      && (!groups[group][1] || groups[group][1].includes(r.status))
      && (!words || [r.id, r.name, r.phone, r.area, r.label, r.message].some((x) => x?.toLowerCase().includes(words))))
    if (sort === 'old') return [...list].reverse()
    if (sort === 'visit') return [...list].sort((a, b) => (a.details?.date ?? '9999').localeCompare(b.details?.date ?? '9999'))
    return list
  }, [inTab, kind, group, q, sort])

  if (!online) {
    return (
      <section className="band"><div className="wrap narrow">
        <h1>Team</h1>
        <p className="lede">The database is not connected yet, so there is nothing to manage here.</p>
      </div></section>
    )
  }

  const week = Date.now() - 7 * 864e5
  const count = (list, set) => list.filter((r) => set.includes(r.status)).length
  const stats = [
    ['Waiting for a reply', count(inTab, waitingSet), 'waiting'],
    ['Confirmed, to do', count(inTab, ['Confirmed']), 'confirmed'],
    ['Done or approved', count(inTab, ['Done', 'Approved']), 'finished'],
    ['New this week', inTab.filter((r) => new Date(r.created_at) > week).length, 'all'],
  ]
  const tabName = tabs.find((t) => t[0] === (tab ?? 'all'))?.[1]

  return (
    <section className="band team-page">
      <div className={`wrap ${session ? '' : 'narrow'}`}>
        {session === undefined && <><h1>Team</h1><p>Loading…</p></>}
        {session === null && <><h1>Team</h1><p className="lede">For VoltSun team members only. Sign in to see and answer requests.</p><Login onIn={setSession} /></>}
        {session && (
          <>
            <div className="team-bar">
              <div>
                <h1>Team dashboard</h1>
                <p>
                  Signed in as <strong>{me?.name || session.user.email}</strong>
                  {me?.service && <>, looks after <strong>{byId[me.service]?.name}</strong></>}
                  {loaded && <>. Updated {loaded.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })}, checks every minute.</>}
                </p>
              </div>
              <div className="actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={refresh} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => exportCsv(shown)} disabled={!shown.length}>Download list</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPw(!pw)} aria-expanded={pw}>Change password</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
              </div>
            </div>
            {pw && <NewPassword onDone={() => setPw(false)} />}

            {!replies && me && <p className="notice">Your database is on an older version. Run the latest <code>supabase/schema.sql</code> in Supabase to turn on replies to customers, member names and deleting.</p>}

            <div className="team-tabs" role="group" aria-label="Service" ref={tabBar}>
              {tabs.map(([id, label]) => {
                const n = count(rows.filter((r) => id === 'all' || svcOf(r) === id), waitingSet)
                return (
                  <button key={id} type="button" aria-pressed={(tab ?? 'all') === id} onClick={() => setTab(id)}>
                    {label}{me?.service === id && <small> (yours)</small>}
                    {n > 0 && <span className="count" title={`${n} waiting for a reply`}>{n}</span>}
                  </button>
                )
              })}
            </div>

            <div className="team-stats">
              {stats.map(([label, n, g]) => (
                <button key={label} type="button" aria-pressed={group === g && kind === 'all'} onClick={() => { setGroup(g); setKind('all') }}>
                  <b>{n}</b><span>{label}</span>
                </button>
              ))}
            </div>

            <div className="team-filter">
              <label className="search"><span>Search</span>
                <input type="search" placeholder="Name, mobile, ID or area" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <label><span>Kind</span><select value={kind} onChange={(e) => setKind(e.target.value)}>{kinds.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select></label>
              <label><span>Status</span><select value={group} onChange={(e) => setGroup(e.target.value)}>{Object.entries(groups).map(([id, [l]]) => <option key={id} value={id}>{l}</option>)}</select></label>
              <label><span>Order</span><select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest first</option><option value="old">Oldest first</option><option value="visit">By requested date</option>
              </select></label>
            </div>

            {err && <p className="form-error" role="alert">{err}</p>}
            {note && !err && <p className="notice" role="status">{note}</p>}

            <p className="team-count">{shown.length} {shown.length === 1 ? 'request' : 'requests'}: {tabName}, {groups[group][0].toLowerCase()}{kind !== 'all' && `, ${kinds.find((k) => k[0] === kind)[1].toLowerCase()}`}</p>
            {shown.length === 0
              ? <p className="team-empty">{rows.length ? 'Nothing matches. Try another service, status or search.' : 'No requests yet. They appear here as soon as a customer sends one.'}</p>
              : <ul className="team-list">{shown.map((r) => <Row key={r.id + r.updated_at} r={r} replies={replies} fresh={new Date(r.created_at) > seen} onSave={saveRow} onDelete={deleteRow} />)}</ul>}

            <details className="team-help">
              <summary>How the team page works</summary>
              <ul>
                <li><b>Your service first.</b> Each member sees the service they look after when they sign in. The tabs show every service, with the number waiting for a reply.</li>
                <li><b>One-click steps.</b> Confirm, Mark done, Approve and Reject change the status at once. The customer sees it in My requests, or by checking their ID and mobile number.</li>
                <li><b>Reply to the customer</b> is shown to them with the status. The <b>team note</b> stays private.</li>
                <li><b>WhatsApp with a ready message</b> opens a chat with the status and your reply already written.</li>
                <li><b>Download list</b> saves what you see as a file that opens in Excel or Google Sheets.</li>
                <li><b>Change password</b> at the top: do this after your first sign-in, so only you know it.</li>
                <li><b>Delete</b> only tests and spam. Mark real requests Done or Cancelled, so the record stays.</li>
                <li><b>Adding a member:</b> in Supabase, open Authentication, Users, Add user, and tick Auto Confirm. Then run this in the SQL Editor, with install, care, charge or connect as the service:
                  <code>insert into public.team (email, name, service) values ('their@email.com', 'Name', 'charge');</code></li>
              </ul>
            </details>
          </>
        )}
      </div>
    </section>
  )
}
