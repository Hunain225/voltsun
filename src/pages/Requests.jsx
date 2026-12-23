import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { byId } from '../data.js'
import { cancelOnline, online, rateOnline, send, statusOf } from '../db.js'
import { load, save } from '../requests.js'

const tone = { Pending: 'busy', 'Waiting for review': 'busy', Confirmed: 'free', Approved: 'free', Listed: 'free', Verified: 'free', Done: 'free', Received: 'free', Saved: 'free', Cancelled: 'off', Rejected: 'off' }
const starText = (n) => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n)

// Once a booking is done, the customer rates it from 1 to 5 and answers one question
function Rate({ r, onRated }) {
  const [stars, setStars] = useState(0)
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (!stars) return setErr('Please choose from 1 to 5 stars.')
    if (!r.sent) return onRated({ rating: stars, feedback: answer.trim() })
    setBusy(true)
    const out = await rateOnline(r.id, r.phone, stars, answer.trim())
    setBusy(false)
    if (out.error) return setErr(out.error)
    if (!out.ok) return setErr('This booking has already been rated, or it is not marked done yet.')
    onRated({ rating: stars, feedback: answer.trim() })
  }
  return (
    <form className="rate" onSubmit={submit}>
      <h3>How did it go?</h3>
      <fieldset className="stars">
        <legend>Your rating, from 1 (poor) to 5 (excellent)</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={n <= stars} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => { setStars(n); setErr('') }}>{n <= stars ? '\u2605' : '\u2606'}</button>
        ))}
      </fieldset>
      <label><span>What is one thing we could do better? (optional)</span>
        <textarea rows="2" maxLength="300" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      </label>
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn btn-sm" disabled={busy}>{busy ? 'Sending…' : 'Send rating'}</button>
    </form>
  )
}
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// Anyone can look up a request from any device with its ID and mobile number
function Lookup() {
  const [id, setId] = useState('')
  const [phone, setPhone] = useState('')
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const check = async (e) => {
    e.preventDefault()
    setBusy(true)
    setOut(await statusOf(id, phone))
    setBusy(false)
  }
  return (
    <form className="lookup" onSubmit={check}>
      <h2>Check a request from another device</h2>
      <div className="fields">
        <label><span>Booking ID</span><input required value={id} onChange={(e) => setId(e.target.value)} placeholder="VS-…" /></label>
        <label><span>Mobile number used</span><input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300 1234567" /></label>
      </div>
      <button className="btn btn-ghost" disabled={busy}>{busy ? 'Checking…' : 'Check status'}</button>
      <p aria-live="polite" className="after">
        {out?.error}
        {out && !out.error && !out.row && 'No request matches that ID and number.'}
        {out?.row && <><strong>{out.row.id}</strong>, {out.row.label}: <em className={`badge ${tone[out.row.status] ?? ''}`}>{out.row.status}</em> Last change {when(out.row.updated_at)}.</>}
      </p>
      {out?.row?.reply && <p className="reply"><b>Reply from VoltSun</b>{out.row.reply}</p>}
    </form>
  )
}

export default function Requests() {
  const [list, setList] = useState(load)
  const [removed, setRemoved] = useState(null)
  const [note, setNote] = useState('')

  const update = (next) => { setList(next); save(next) }
  const change = (r, more) => update(load().map((x) => (x.id === r.id ? { ...x, ...more } : x)))
  const remove = (r) => { setRemoved({ r, at: list.indexOf(r) }); update(list.filter((x) => x !== r)) }
  const undo = () => { update([...list.slice(0, removed.at), removed.r, ...list.slice(removed.at)]); setRemoved(null) }

  // Fetch the latest status of every request that reached the team
  useEffect(() => {
    if (!online) return
    let stop = false
    Promise.all(load().filter((r) => r.sent && r.phone).map(async (r) => [r.id, await statusOf(r.id, r.phone)])).then((all) => {
      if (stop) return
      const fresh = Object.fromEntries(all.filter(([, x]) => x.row).map(([id, x]) => [id, x.row]))
      update(load().map((r) => (fresh[r.id] ? { ...r, status: fresh[r.id].status, reply: fresh[r.id].reply ?? null, changed: fresh[r.id].updated_at, rating: fresh[r.id].rating ?? r.rating } : r)))
    })
    return () => { stop = true }
  }, [])

  const cancel = async (r) => {
    if (!r.sent) return change(r, { status: 'Cancelled' })
    const out = await cancelOnline(r.id, r.phone)
    if (out.error) return setNote(out.error)
    if (!out.status) return setNote(`${r.id} can no longer be cancelled here. Please contact the team.`)
    change(r, { status: 'Cancelled' })
  }

  const retry = async (r) => {
    setNote(`Sending ${r.id}…`)
    const out = await send(r.row)
    if (!out.ok) return setNote(out.error)
    change(r, { sent: true })
    setNote(`${r.id} has been sent to the team.`)
  }

  return (
    <section className="band">
      <div className="wrap narrow">
        <h1>My requests</h1>
        <p className="lede">
          {online
            ? 'Requests you send are listed here on this device, with their latest status from the team.'
            : 'Requests you prepare are saved in this browser, on this device only.'}
        </p>
        <dl className="legend-list">
          <div><dt>Pending</dt><dd>Waiting for a team member or partner to confirm.</dd></div>
          <div><dt>Received</dt><dd>Your message or report reached the team.</dd></div>
          <div><dt>Confirmed</dt><dd>{online ? 'A team member has accepted it and will contact you.' : 'Appears once VoltSun is live and someone accepts your request.'}</dd></div>
          <div><dt>Done</dt><dd>The work is finished, or the team has dealt with it.</dd></div>
          <div><dt>Cancelled</dt><dd>You or the team cancelled it. You can still read or remove it.</dd></div>
        </dl>
        <p className="src">Partner applications show Pending, then Listed (shown on the website), then Verified (documents and a visit checked), or Rejected.</p>
        {(removed || note) && (
          <p className="notice" role="status">
            {note}
            {removed && <>{note && ' '}{removed.r.id} removed from this device. <button type="button" className="link" onClick={undo}>Undo</button></>}
          </p>
        )}
        {list.length === 0
          ? (
            <>
              <p>You have no saved requests on this device.</p>
              <Link className="btn" to="/book">Book a service</Link>
            </>
          )
          : (
            <ul className="reqs">
              {list.map((r) => {
                const status = r.status ?? 'Pending'
                const open = status === 'Pending' || (status === 'Confirmed' && r.sent)
                const booking = !r.row || r.row.kind === 'booking'
                return (
                  <li key={r.id}>
                    <details>
                      <summary>
                        <span>
                          <strong>{r.label ?? byId[r.service]?.name ?? 'Request'}</strong>
                          <small>{r.id}, saved {r.made}{online ? (r.sent ? ', sent to the team' : ', not sent yet') : r.shared ? ', shared' : ''}</small>
                        </span>
                        <em className={`badge ${tone[status] ?? ''}`}>{status}</em>
                      </summary>
                      <pre className="ticket">{r.text}</pre>
                    </details>
                    {r.reply && <p className="reply"><b>Reply from VoltSun{r.changed && `, ${when(r.changed)}`}</b>{r.reply}</p>}
                    {status === 'Done' && booking && (r.rating
                      ? <p className="rated">Your rating: <b aria-label={`${r.rating} out of 5`}>{starText(r.rating)}</b>. Thank you.</p>
                      : <Rate r={r} onRated={(x) => change(r, x)} />)}
                    <div className="actions">
                      {online && r.row && !r.sent && status !== 'Cancelled' && <button type="button" className="btn btn-sm" onClick={() => retry(r)}>Send to the team</button>}
                      {status !== 'Cancelled' && <a className={`btn btn-sm ${online ? 'btn-ghost' : ''}`} href={`https://wa.me/?text=${encodeURIComponent(r.text)}`} target="_blank" rel="noreferrer" onClick={() => change(r, { shared: true })}>Share on WhatsApp</a>}
                      {open && booking && !r.sent && r.v && <Link className="btn btn-ghost btn-sm" to={`/${r.service}/book?edit=${r.id}`}>Change</Link>}
                      {open && booking && <button type="button" className="btn btn-ghost btn-sm" onClick={() => cancel(r)}>Cancel booking</button>}
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(r)}>Remove</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        {online && <Lookup />}
      </div>
    </section>
  )
}
