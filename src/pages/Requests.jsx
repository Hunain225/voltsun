import { useState } from 'react'
import { Link } from 'react-router-dom'
import { byId } from '../data.js'
import { load, save } from '../requests.js'

export default function Requests() {
  const [list, setList] = useState(load)
  const [removed, setRemoved] = useState(null)

  const update = (next) => { setList(next); save(next) }
  const remove = (r) => { setRemoved({ r, at: list.indexOf(r) }); update(list.filter((x) => x !== r)) }
  const undo = () => { update([...list.slice(0, removed.at), removed.r, ...list.slice(removed.at)]); setRemoved(null) }
  const shared = (r) => update(list.map((x) => (x === r ? { ...x, shared: true } : x)))

  return (
    <section className="band">
      <div className="wrap narrow">
        <h1>My requests</h1>
        <p className="lede">Requests you prepare are saved in this browser, on this device only.</p>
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
              {list.map((r) => (
                <li key={r.id}>
                  <details>
                    <summary>
                      <span><strong>{byId[r.service]?.name ?? 'Service'}</strong><small>{r.id}, saved {r.made}</small></span>
                      <em>{r.shared ? 'Shared' : 'Not sent yet'}</em>
                    </summary>
                    <pre className="ticket">{r.text}</pre>
                  </details>
                  <div className="actions">
                    <a className="btn btn-sm" href={`https://wa.me/?text=${encodeURIComponent(r.text)}`} target="_blank" rel="noreferrer" onClick={() => shared(r)}>Share on WhatsApp</a>
                    <Link className="btn btn-ghost btn-sm" to={`/book?edit=${r.id}`}>Change</Link>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(r)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
      </div>
    </section>
  )
}
