import type { StoredSession } from '../../models/session'

/**
 * Keeps the session in localStorage so it survives reloads and closing the
 * browser (PLAN.md §5.8). The server's expiry is authoritative: an expired or
 * malformed entry is removed and treated as signed out. Anything that can run
 * script on this origin can read the token, hence the strict CSP in the plan.
 */
const STORAGE_KEY = 'translafolio.session'

const isStoredSession = (value: unknown): value is StoredSession => {
  if (typeof value !== 'object' || value === null) return false
  const { token, expiresAt } = value as Record<string, unknown>
  return typeof token === 'string' && typeof expiresAt === 'string'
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
