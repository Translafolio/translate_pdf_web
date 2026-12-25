import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storedSession } from '@/shared/utils/storage/storedSession'

beforeEach(() => localStorage.clear())

afterEach(() => vi.useRealTimers())

describe('storedSession', () => {
  const future = () => new Date(Date.now() + 3_600_000).toISOString()

  it('keeps a session until it expires', () => {
    storedSession.set({ expiresAt: future() })
    expect(storedSession.get()).toEqual({ expiresAt: expect.any(String) })
  })

  it('removes an expired session', () => {
    storedSession.set({ expiresAt: new Date(Date.now() - 1000).toISOString() })
    expect(storedSession.get()).toBeNull()
    expect(localStorage.getItem(storedSession.key)).toBeNull()
  })

  it('removes entries that are damaged, from before the cookie, or have a bad date', () => {
    for (const value of ['not json', 'null', '5', JSON.stringify({ expiresAt: future(), token: 'secret' }), JSON.stringify({ expiresAt: 'soon' }), JSON.stringify({})]) {
      localStorage.setItem(storedSession.key, value)
      expect(storedSession.get()).toBeNull()
      expect(localStorage.getItem(storedSession.key)).toBeNull()
    }
  })

  it('clears the session', () => {
    storedSession.set({ expiresAt: future() })
    storedSession.clear()
    expect(storedSession.get()).toBeNull()
  })
})
