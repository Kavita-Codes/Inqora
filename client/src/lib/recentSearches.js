const KEY = 'inqora.guestHistory'
const MAX = 12

export const getGuestSearches = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const pushGuestSearch = ({ query, sourceFilter = 'All', resultCount = 0 }) => {
  if (!query) return []
  const existing = getGuestSearches().filter((item) => item.query !== query)
  const next = [
    { id: `gh_${Date.now()}`, query, sourceFilter, resultCount, createdAt: new Date().toISOString() },
    ...existing
  ].slice(0, MAX)
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export const removeGuestSearch = (id) => {
  const next = getGuestSearches().filter((item) => item.id !== id)
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export const clearGuestSearches = () => localStorage.removeItem(KEY)
