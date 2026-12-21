// Booking requests are kept in this browser only. There is no server.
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

export const newId = () => `VS-${Date.now().toString(36).slice(-6).toUpperCase()}`
