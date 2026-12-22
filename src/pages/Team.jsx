import { useCallback, useEffect, useState } from 'react'
import { byId } from '../data.js'
import { getDb, online } from '../db.js'

// Statuses the team can set, by kind of request
const steps = {
  booking: ['Pending', 'Confirmed', 'Done', 'Cancelled'],
  partner: ['Waiting for review', 'Approved', 'Rejected'],
  report: ['Received', 'Done'],
  contact: ['Received', 'Done'],
}
const kinds = [['all', 'Everything'], ['booking', 'Bookings'], ['partner', 'Partners'], ['report', 'Reports'], ['contact', 'Messages']]
const tone = { Pending: 'busy', 'Waiting for review': 'busy', Received: 'busy', Confirmed: 'free', Approved: 'free', Done: 'free', Cancelled: 'off', Rejected: 'off' }
const closed = ['Done', 'Cancelled', 'Rejected']
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const wa = (p) => `https://wa.me/92${p.slice(1)}`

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
    if (error) return setErr('Wrong email or password.')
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
    </form>
  )
}

function Row({ r, onSave }) {
  const [status, setStatus] = useState(r.status)
  const [note, setNote] = useState(r.team_note ?? '')
  const [busy, setBusy] = useState(false)
  const [docs, setDocs] = useState(null)
  const changed = status !== r.status || note !== (r.team_note ?? '')

  const save = async () => {
    setBusy(true)
    await onSave(r.id, { status, team_note: note || null })
    setBusy(false)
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
    <li className="team-row">
      <div className="team-top">
        <span>
          <strong>{r.label ?? byId[r.service]?.name ?? r.kind}</strong>
          <small>{r.id}, {when(r.created_at)}{r.updated_at !== r.created_at && `, changed ${when(r.updated_at)}`}</small>
        </span>
        <em className={`badge ${tone[r.status] ?? ''}`}>{r.status}</em>
      </div>
      {(r.name || r.phone) && (
        <p className="team-who">
          {r.name}{r.area && `, ${r.area}`}
          {r.phone && <> · <a href={`tel:${r.phone}`}>{r.phone}</a> · <a href={wa(r.phone)} target="_blank" rel="noreferrer">WhatsApp</a></>}
        </p>
      )}
      <details>
        <summary>Full request</summary>
        <pre className="ticket">{r.message}</pre>
      </details>
      {r.files?.length > 0 && (
        docs
          ? <ul className="team-docs">{docs.map(([n, u]) => <li key={n}>{u ? <a href={u} target="_blank" rel="noreferrer">{n}</a> : `${n} (could not open)`}</li>)}</ul>
          : <button type="button" className="link" onClick={open}>Open {r.files.length} document{r.files.length > 1 ? 's' : ''}</button>
      )}
      <div className="team-edit">
        <label><span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>{(steps[r.kind] ?? [r.status]).map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label className="grow"><span>Team note (only the team sees this)</span><input value={note} maxLength="1000" onChange={(e) => setNote(e.target.value)} /></label>
        <button type="button" className="btn btn-sm" disabled={!changed || busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </li>
  )
}

export default function Team() {
  const [session, setSession] = useState(undefined)
  const [rows, setRows] = useState([])
  const [err, setErr] = useState('')
  const [kind, setKind] = useState('all')
  const [showClosed, setShowClosed] = useState(false)
  const [busy, setBusy] = useState(false)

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
    const [{ data, error }, team] = await Promise.all([
      db.from('requests').select('*').order('created_at', { ascending: false }).limit(500),
      db.rpc('is_team'),
    ])
    setBusy(false)
    if (error) return setErr('Could not load requests. Check your connection and try again.')
    setErr(team.data ? '' : 'You are signed in, but your email is not on the team list yet, so no requests are shown.')
    setRows(data)
  }, [])

  useEffect(() => { if (session) refresh() }, [session, refresh])

  const saveRow = async (id, more) => {
    const db = await getDb()
    const { data, error } = await db.from('requests').update(more).eq('id', id).select().single()
    if (error) return setErr('Could not save that change. Please try again.')
    setRows((all) => all.map((r) => (r.id === id ? data : r)))
  }

  const signOut = async () => {
    const db = await getDb()
    await db.auth.signOut()
    setRows([])
  }

  if (!online) {
    return (
      <section className="band"><div className="wrap narrow">
        <h1>Team</h1>
        <p className="lede">The database is not connected yet, so there is nothing to manage here.</p>
      </div></section>
    )
  }

  const shown = rows.filter((r) => (kind === 'all' || r.kind === kind) && (showClosed || !closed.includes(r.status)))
  const waiting = rows.filter((r) => ['Pending', 'Waiting for review', 'Received'].includes(r.status)).length

  return (
    <section className="band">
      <div className={`wrap ${session ? '' : 'narrow'}`}>
        <h1>Team</h1>
        {session === undefined && <p>Loading…</p>}
        {session === null && <><p className="lede">For VoltSun team members only.</p><Login onIn={setSession} /></>}
        {session && (
          <>
            <div className="team-bar">
              <p>Signed in as <strong>{session.user.email}</strong>. {waiting} waiting for a reply.</p>
              <div className="actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={refresh} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
              </div>
            </div>
            <div className="team-filter">
              <div className="seg" role="group" aria-label="Kind of request">
                {kinds.map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}
              </div>
              <label className="tick"><input type="checkbox" checked={showClosed} onChange={() => setShowClosed(!showClosed)} />Show finished and cancelled</label>
            </div>
            {err && <p className="form-error" role="alert">{err}</p>}
            {shown.length === 0
              ? <p>Nothing here right now.</p>
              : <ul className="team-list">{shown.map((r) => <Row key={r.id + r.updated_at} r={r} onSave={saveRow} />)}</ul>}
          </>
        )}
      </div>
    </section>
  )
}
