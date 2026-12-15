import type { AuthUser } from '../api/types'

// There is no "who am I" endpoint, so the AuthUser returned by /login/ or
// /register/ is kept here. The `auth` cookie itself is handled by the browser.
const KEY = 'dune.authUser'

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return ['id', 'email', 'name', 'username'].every((k) => typeof v[k] === 'string')
}

export function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isAuthUser(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveUser(user: AuthUser | null): void {
  try {
    if (user) localStorage.setItem(KEY, JSON.stringify(user))
    else localStorage.removeItem(KEY)
  } catch {
    // Storage may be unavailable (private mode); the in-memory state still works.
  }
}
