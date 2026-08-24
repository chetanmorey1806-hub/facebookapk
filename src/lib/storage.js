import { buildSeed } from './seed'

const KEY = 'fb_clone_db_v1'
const SESSION = 'fb_clone_session_v1'

export function loadDB() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('Corrupt DB, reseeding', e)
  }
  const seed = buildSeed()
  const db = {
    users: seed.users,
    posts: seed.posts,
    reels: seed.reels,
    stories: seed.stories,
    friendRequests: seed.friendRequests,
    notifications: seed.notifications,
    messages: [],
  }
  saveDB(db)
  return db
}

export function saveDB(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch (e) {
    // Quota exceeded (usually a large uploaded video/image) — keep the app alive.
    console.warn('Could not persist DB', e)
  }
}

export function resetDB() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(SESSION)
}

export const getSession = () => localStorage.getItem(SESSION)
export const setSession = (id) => (id ? localStorage.setItem(SESSION, id) : localStorage.removeItem(SESSION))

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 10)}`

export function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return `${Math.max(s, 1)}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d`
  const w = Math.floor(d / 7)
  if (w < 5) return `${w}w`
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function countLabel(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace('.0', '')}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.0', '')}K`
  return `${n}`
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
