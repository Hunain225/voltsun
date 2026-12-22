// A copy of every request stays in this browser, so My requests works on this device.
// When Supabase is set up (see db.js) the request is also sent to the team.
const KEY = 'voltsun-requests'

export function load() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

// Returns false when the browser blocks storage, for example in private mode.
export function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

export function put(req) {
  const list = load()
  const i = list.findIndex((r) => r.id === req.id)
  if (i < 0) list.unshift(req)
  else list[i] = { ...list[i], ...req }
  return save(list)
}

// Random, so nobody can guess another customer's ID
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newId = () => 'VS-' + [...crypto.getRandomValues(new Uint8Array(7))].map((n) => letters[n % letters.length]).join('')

export const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// Saves the local copy of a request. row is what was (or will be) sent to the server.
export const keep = (row, sent, more = {}) => put({
  id: row.id, service: row.service, label: row.label, text: row.message, phone: row.phone,
  made: today(), status: row.status, row, sent, ...more,
})
