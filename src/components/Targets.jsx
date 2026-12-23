import { useEffect, useMemo, useState } from 'react'
import { byId } from '../data.js'
import { getDb } from '../db.js'
import { metrics, monthName, months, noPlan, show, showShort, valueIn } from '../targets.js'
import Icon from './Icons.jsx'

// "How far are we?" Each member's targets from their plan, and progress counted from requests.

const isDemo = (r) => r.id.startsWith('VS-DEMO')
const missingTable = (e) => e && (e.code === '42P01' || e.code === 'PGRST205' || /targets/.test(e.message ?? '') && /exist|find/.test(e.message ?? ''))

// Round numbers for the chart's grid lines
function ticks(top) {
  const raw = top / 3
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1)))
  const step = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw) ?? mag * 10
  return [step, step * 2, step * 3].filter((t) => t < top * 1.02)
}

function Bars({ m, data, goal, picked, onPick }) {
  const [hover, setHover] = useState(null)
  const top = Math.max(1, goal ?? 0, m.mark?.value ?? 0, ...data.map((d) => d.v)) * 1.15
  const at = (v) => `${(v / top) * 100}%`
  const focus = data.find((d) => d.key === (hover ?? picked)) ?? data[data.length - 1]
  const share = goal ? Math.round((focus.v / goal) * 100) : null
  return (
    <div className="tg-chart">
      <div className="tg-frame">
        <div className="tg-y" aria-hidden="true">
          {ticks(top).map((t) => <span key={t} style={{ bottom: at(t) }}>{showShort(m.unit, t)}</span>)}
          <span style={{ bottom: 0 }}>0</span>
        </div>
        <div className="tg-plot" onPointerLeave={() => setHover(null)}>
          {ticks(top).map((t) => <span key={t} className="tg-grid-line" style={{ bottom: at(t) }} />)}
          {goal != null && <span className="tg-line is-goal" style={{ bottom: at(goal) }}><em>Target {showShort(m.unit, goal)}</em></span>}
          {m.mark && <span className="tg-line is-mark" style={{ bottom: at(m.mark.value) }}><em>{m.mark.label} {showShort(m.unit, m.mark.value)}</em></span>}
          {data.map((d) => (
            <button
              key={d.key}
              type="button"
              className={`tg-bar ${d.key === picked ? 'on' : ''} ${goal != null && d.v >= goal ? 'met' : ''}`}
              onPointerEnter={() => setHover(d.key)}
              onFocus={() => setHover(d.key)}
              onBlur={() => setHover(null)}
              onClick={() => onPick(d.key)}
              aria-label={`${monthName(d.key, true)}: ${show(m.unit, d.v)}${goal ? ` of ${show(m.unit, goal)}` : ''}`}
              aria-pressed={d.key === picked}
            >
              <i style={{ height: d.v ? `max(4px, ${at(d.v)})` : 0 }}>{d.v > 0 && <b>{showShort(m.unit, d.v)}</b>}</i>
            </button>
          ))}
        </div>
      </div>
      <div className="tg-x" aria-hidden="true">{data.map((d) => <span key={d.key} className={d.key === picked ? 'on' : ''}>{monthName(d.key)}</span>)}</div>
      <p className="tg-read" aria-live="polite">
        <b>{monthName(focus.key, true)}:</b> {show(m.unit, focus.v)}{goal ? ` of ${show(m.unit, goal)} (${share}%)` : ''}
      </p>
    </div>
  )
}

// Where the month should be by today if work were spread evenly
function pace(month) {
  const now = new Date()
  const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  if (key !== month) return null
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  return { part: now.getDate() / days, left: days - now.getDate() }
}

function Ring({ m, value, goal, onClick }) {
  const share = goal ? Math.min(1, value / goal) : 0
  const r = 26
  const c = 2 * Math.PI * r
  const met = goal != null && value >= goal
  return (
    <button type="button" className={`tg-ring ${met ? 'met' : ''}`} onClick={onClick}>
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="tg-ring-bg" />
        {goal != null && <circle cx="32" cy="32" r={r} className="tg-ring-fg" strokeDasharray={`${share * c} ${c}`} transform="rotate(-90 32 32)" />}
      </svg>
      <span className="tg-ring-pc">{goal != null ? `${Math.round(share * 100)}%` : '–'}</span>
      <span className="tg-ring-txt"><b>{m.label}</b><small>{show(m.unit, value)}{goal != null ? ` of ${show(m.unit, goal)}` : ', no target yet'}</small></span>
    </button>
  )
}

function Card({ m, rows, list, month, setMonth, goal, fromPlan, onSave, saving, who }) {
  const [edit, setEdit] = useState(false)
  const [text, setText] = useState('')
  const data = list.map((key) => ({ key, v: valueIn(m, rows, key) }))
  const now = data.find((d) => d.key === month)?.v ?? 0
  const share = goal ? Math.min(100, (now / goal) * 100) : 0
  const met = goal != null && now >= goal
  const custom = goal != null && goal !== m.goal
  const p = m.period === 'month' && goal != null && !met ? pace(month) : null
  const due = p ? goal * p.part : 0
  const perDay = p && p.left > 0 ? (goal - now) / p.left : 0

  const save = (e) => {
    e.preventDefault()
    const n = Number(String(text).replace(/[^0-9.]/g, ''))
    if (!(n > 0)) return
    onSave(m.id, n).then((ok) => ok && setEdit(false))
  }

  return (
    <article className="tg-card" id={`tg-${m.id}`}>
      <header className="tg-head">
        <h3>{m.label}</h3>
        <span className="tg-when">{m.period === 'total' ? `Total by end of ${monthName(month)}` : monthName(month, true)}</span>
      </header>
      <p className="tg-now">
        <b>{show(m.unit, now)}</b>
        {goal != null ? <span>of {show(m.unit, goal)} target</span> : <span>No target set</span>}
      </p>
      {goal != null && (
        <div className="tg-progress">
          <div className="tg-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(share)} aria-label={`${m.label}: ${Math.round(share)}% of target`}>
            <i className={met ? 'met' : ''} style={{ width: `${share}%` }} />
            {p && <span className="tg-pace" style={{ left: `${p.part * 100}%` }} title={`Where you should be by today: ${show(m.unit, due)}`} />}
          </div>
          <span className={`tg-state ${met ? 'met' : ''}`}>
            {met ? <><Icon name="check" size={16} />Target met</> : `${show(m.unit, goal - now)} to go`}
          </span>
        </div>
      )}
      {p && (
        <p className={`tg-pace-text ${now >= due ? 'ok' : ''}`}>
          {now >= due
            ? <>On pace. By today you needed about {show(m.unit, due)}.</>
            : <>Behind pace: by today you needed about {show(m.unit, due)}. {p.left > 0 ? <>About <b>{show(m.unit, Math.ceil(perDay))} a day</b> for the last {p.left} {p.left === 1 ? 'day' : 'days'} reaches the target.</> : null}</>}
        </p>
      )}
      <Bars m={m} data={data} goal={goal} picked={month} onPick={setMonth} />
      {edit
        ? (
          <form className="tg-edit" onSubmit={save}>
            <label><span>New target {m.unit === 'rs' ? '(Rs)' : m.unit === 'kw' ? '(kW)' : ''}{m.period === 'month' ? ', per month' : ', in total'}</span>
              <input inputMode="decimal" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={goal ? String(goal) : 'For example 20'} /></label>
            <button className="btn btn-sm" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit(false)}>Cancel</button>
          </form>
        )
        : (
          <div className="tg-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setText(goal ? String(goal) : ''); setEdit(true) }}>{goal != null ? 'Change target' : 'Set a target'}</button>
            {custom && <button type="button" className="tg-link" disabled={saving} onClick={() => onSave(m.id, null)}>{m.goal != null ? `Back to plan (${show(m.unit, m.goal)})` : 'Remove target'}</button>}
          </div>
        )}
      <p className="tg-src">
        {custom ? `Target set by ${fromPlan?.by || who || 'the team'}.` : m.source ?? 'No target in the plan.'}{' '}
        <span>Counted: {m.how}</span>
      </p>
    </article>
  )
}

export default function Targets({ rows, allowed, start, who }) {
  const [svc, setSvc] = useState(start && allowed.includes(start) ? start : allowed[0])
  const list = useMemo(() => months(6), [])
  const [month, setMonth] = useState(list[list.length - 1])
  const [saved, setSaved] = useState({})
  const [missing, setMissing] = useState(false)
  const [saving, setSaving] = useState('')
  const [err, setErr] = useState('')
  const hasDemo = rows.some(isDemo)
  const [demo, setDemo] = useState(true)

  useEffect(() => {
    let stop = false
    getDb().then((db) => db.from('targets').select('service, metric, goal, updated_by').eq('service', svc)).then(({ data, error }) => {
      if (stop) return
      if (error) { setMissing(missingTable(error)); if (!missingTable(error)) setErr('Could not load saved targets. The targets from the plan are shown.'); return }
      setMissing(false)
      setErr('')
      setSaved(Object.fromEntries((data ?? []).map((t) => [t.metric, { goal: Number(t.goal), by: t.updated_by }])))
    })
    return () => { stop = true }
  }, [svc])

  const use = demo ? rows : rows.filter((r) => !isDemo(r))

  const save = async (metric, goal) => {
    if (missing) { setErr('Saving targets needs one more step: run supabase/targets.sql in the Supabase SQL Editor.'); return false }
    setSaving(metric)
    const db = await getDb()
    const res = goal == null
      ? await db.from('targets').delete().eq('service', svc).eq('metric', metric)
      : await db.from('targets').upsert({ service: svc, metric, goal, updated_by: who || null, updated_at: new Date().toISOString() }, { onConflict: 'service,metric' })
    setSaving('')
    if (res.error) { setErr(missingTable(res.error) ? 'Saving targets needs one more step: run supabase/targets.sql in the Supabase SQL Editor.' : 'Could not save that target. Please try again.'); return false }
    setErr('')
    setSaved((s) => {
      const n = { ...s }
      if (goal == null) delete n[metric]
      else n[metric] = { goal, by: who }
      return n
    })
    return true
  }

  return (
    <div className="targets">
      {allowed.length > 1 && (
        <div className="seg tg-svc" role="group" aria-label="Service">
          {allowed.map((id) => <button key={id} type="button" aria-pressed={svc === id} onClick={() => setSvc(id)}><Icon name={id} size={16} />{byId[id].short}</button>)}
        </div>
      )}
      <div className="tg-bar-top">
        <p>
          Progress for <b>{byId[svc].name}</b>, counted from the requests in this dashboard. Mark jobs
          <b> Done</b> when they are finished and they appear here.
        </p>
        <label className="tg-month"><span>Month</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>{[...list].reverse().map((k) => <option key={k} value={k}>{monthName(k, true)}</option>)}</select>
        </label>
        {hasDemo && <label className="tg-demo"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />Include demo rows</label>}
      </div>
      {noPlan[svc] && <p className="d-hint">{noPlan[svc]}</p>}
      {missing && <p className="notice">Targets from the plans are shown. To save your own targets, run <code>supabase/targets.sql</code> once in the Supabase SQL Editor.</p>}
      {err && <p className="form-error" role="alert">{err}</p>}
      <div className="tg-rings" aria-label="All targets at a glance">
        {metrics[svc].map((m) => (
          <Ring key={m.id} m={m} value={valueIn(m, use, month)} goal={saved[m.id]?.goal ?? m.goal} onClick={() => document.getElementById(`tg-${m.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
        ))}
      </div>
      <div className="tg-grid">
        {metrics[svc].map((m) => (
          <Card
            key={svc + m.id}
            m={m}
            rows={use}
            list={list}
            month={month}
            setMonth={setMonth}
            goal={saved[m.id]?.goal ?? m.goal}
            fromPlan={saved[m.id]}
            onSave={save}
            saving={saving === m.id}
            who={who}
          />
        ))}
      </div>
      <p className="tg-foot">Targets come from each member’s own feasibility study and business plan. They are goals, not promises.{hasDemo && demo ? ' Demo rows are counted: untick the box to see real customers only.' : ''}</p>
    </div>
  )
}
