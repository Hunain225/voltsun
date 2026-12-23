// Talks to Supabase. Without the two environment variables the site works offline:
// requests stay in the browser, as before.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY

export const online = Boolean(url && key)

// The library loads only when it is first needed, so pages stay light
let client
export const getDb = async () => {
  if (!online) return null
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url, key)
  }
  return client
}

// 0300-1234567, +92 300 1234567 and 03001234567 all become 03001234567
export const cleanPhone = (p = '') => {
  const d = p.replace(/\D/g, '')
  return d.startsWith('92') ? `0${d.slice(2)}` : d
}

const friendly = (e) => {
  const m = e?.message ?? ''
  if (/Too many|a lot of requests/.test(m)) return m
  if (/duplicate key/.test(m)) return 'This request was already sent.'
  if (/fetch|network|Failed/i.test(m)) return 'No internet connection, or the server could not be reached.'
  return 'The server did not accept it. Please try again.'
}

// Sends one request. Returns { ok: true }, or { ok: false, error } with words a customer can read.
export async function send(row) {
  try {
    const db = await getDb()
    if (!db) return { ok: false, offline: true }
    const { error } = await db.from('requests').insert(row)
    return error ? { ok: false, error: friendly(error) } : { ok: true }
  } catch (e) {
    return { ok: false, error: friendly(e) }
  }
}

const safeName = (n) => n.normalize('NFKD').replace(/[^\w.-]+/g, '-').slice(-80)

// Uploads partner documents into a folder named after the application. Returns the stored paths.
export async function upload(id, files) {
  const db = await getDb()
  const paths = []
  for (const f of files) {
    const path = `${id}/${Date.now().toString(36)}-${safeName(f.name)}`
    const { error } = await db.storage.from('partner-docs').upload(path, f, { contentType: f.type })
    if (error) throw new Error(`Could not upload ${f.name}. ${/size|large/i.test(error.message) ? 'Files must be under 5 MB.' : 'Please try again.'}`)
    paths.push(path)
  }
  return paths
}

export async function statusOf(id, phone) {
  try {
    const db = await getDb()
    const { data, error } = await db.rpc('request_status', { p_id: id, p_phone: cleanPhone(phone) })
    if (error) return { error: friendly(error) }
    return { row: data?.[0] ?? null }
  } catch (e) {
    return { error: friendly(e) }
  }
}

// Rates a finished booking once. Returns { ok: true }, { ok: false } when it cannot be rated, or { error }.
export async function rateOnline(id, phone, stars, answer) {
  try {
    const db = await getDb()
    const { data, error } = await db.rpc('rate_request', { p_id: id, p_phone: cleanPhone(phone), p_stars: stars, p_answer: answer || null })
    if (error) return { error: friendly(error) }
    return { ok: data === true }
  } catch (e) {
    return { error: friendly(e) }
  }
}

export async function cancelOnline(id, phone) {
  try {
    const db = await getDb()
    const { data, error } = await db.rpc('cancel_request', { p_id: id, p_phone: cleanPhone(phone) })
    if (error) return { error: friendly(error) }
    return { status: data }
  } catch (e) {
    return { error: friendly(e) }
  }
}
