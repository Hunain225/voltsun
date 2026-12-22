import { useState } from 'react'
import { Link } from 'react-router-dom'
import { byId } from '../data.js'
import { load, save } from '../requests.js'

const tone = { Pending: 'busy', Cancelled: 'off', 'Waiting for review': 'busy', Saved: 'free' }

export default function Requests() {
  const [list, setList] = useState(load)
  const [removed, setRemoved] = useState(null)

  const update = (next) => { setList(next); save(next) }
  const change = (r, more) => update(list.map((x) => (x === r ? { ...x, ...more } : x)))
  const remove = (r) => { setRemoved({ r, at: list.indexOf(r) }); update(list.filter((x) => x !== r)) }
  const undo = () => { update([...list.slice(0, removed.at), removed.r, ...list.slice(removed.at)]); setRemoved(null) }

  return (
    <section className="band">
      <div className="wrap narrow">
        <h1>My requests</h1>
        <p className="lede">Requests you prepare are saved in this browser, on this device only.</p>
        <dl className="legend-list">
          <div><dt>Pending</dt><dd>Waiting for a team member or partner to confirm.</dd></div>
          <div><dt>Confirmed</dt><dd>Appears once VoltSun is live and someone accepts your request.</dd></div>
          <div><dt>Cancelled</dt><dd>You cancelled it. You can still read or remove it.</dd></div>
        </dl>
        {removed && (
          <p className="notice" role="status">
            {removed.r.id} removed. <button type="button" className="link" onClick={undo}>Undo</button>
          </p>
        )}
        {list.length === 0
          ? (
            <>
              <p>You have no saved requests yet.</p>
              <Link className="btn" to="/book">Book a service</Link>
            </>
          )
          : (
            <ul className="reqs">
              {list.map((r) => {
                const status = r.status ?? 'Pending'
                const live = status === 'Pending'
                return (
                  <li key={r.id}>
                    <details>
                      <summary>
                        <span><strong>{r.label ?? byId[r.service]?.name ?? 'Request'}</strong><small>{r.id}, saved {r.made}{r.shared ? ', shared' : ''}</small></span>
                        <em className={`badge ${tone[status] ?? ''}`}>{status}</em>
                      </summary>
                      <pre className="ticket">{r.text}</pre>
                    </details>
                    <div className="actions">
                      {status !== 'Cancelled' && <a className="btn btn-sm" href={`https://wa.me/?text=${encodeURIComponent(r.text)}`} target="_blank" rel="noreferrer" onClick={() => change(r, { shared: true })}>Share on WhatsApp</a>}
                      {live && <Link className="btn btn-ghost btn-sm" to={`/book?edit=${r.id}`}>Change</Link>}
                      {live && <button type="button" className="btn btn-ghost btn-sm" onClick={() => change(r, { status: 'Cancelled' })}>Cancel booking</button>}
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(r)}>Remove</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
      </div>
    </section>
  )
}
