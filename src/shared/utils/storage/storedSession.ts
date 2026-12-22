import type { StoredSession } from '../../models/session'

/**
 * Remembers in localStorage that this browser is signed in, and until when, so
 * that every tab knows it at once (PLAN.md §5.8). It holds no secret: the token
 * is in an HttpOnly cookie. The server's expiry is authoritative: an expired or
 * malformed entry is removed and treated as signed out.
 */
const STORAGE_KEY = 'translafolio.session'

const isStoredSession = (value: unknown): value is StoredSession => {
  if (typeof value !== 'object' || value === null) return false
  // Entries from before the cookie hold the token itself. They must not stay.
  return typeof (value as Record<string, unknown>).expiresAt === 'string' && !('token' in value)
}

const isExpired = (session: StoredSession, now = Date.now()) => {
  const expiresAt = Date.parse(session.expiresAt)
  return Number.isNaN(expiresAt) || expiresAt <= now
}

export const storedSession = {
  key: STORAGE_KEY,

  get(): StoredSession | null {
    let parsed: unknown
    try {
      parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    } catch {
      parsed = null
    }
    if (!isStoredSession(parsed) || isExpired(parsed)) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  },

  set(session: StoredSession): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY)
  },
}
