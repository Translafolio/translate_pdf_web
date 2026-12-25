import { beforeEach, describe, expect, it } from 'vitest'
import { storedSession } from '@/shared/utils/storage/storedSession'
import { useSession } from '@/shared/stores/useSession'

const future = () => new Date(Date.now() + 3_600_000).toISOString()

beforeEach(() => {
  localStorage.clear()
  useSession.setState({ session: null, endReason: null })
})

describe('useSession', () => {
  it('saves a started session, and clears the reason', () => {
    useSession.setState({ endReason: 'expired' })
    useSession.getState().start({ expiresAt: future() })
    expect(useSession.getState().session).not.toBeNull()
    expect(useSession.getState().endReason).toBeNull()
    expect(storedSession.get()).not.toBeNull()
  })

  it('forgets an ended session and says why', () => {
    useSession.getState().start({ expiresAt: future() })
    useSession.getState().end('expired')
    expect(useSession.getState()).toMatchObject({ session: null, endReason: 'expired' })
    expect(storedSession.get()).toBeNull()
  })

  it('follows another tab that signed in', () => {
    storedSession.set({ expiresAt: future() })
    useSession.setState({ endReason: 'expired' })
    useSession.getState().syncFromStorage()
    expect(useSession.getState().session).not.toBeNull()
    expect(useSession.getState().endReason).toBeNull()
  })

  it('follows another tab that signed out', () => {
    useSession.getState().start({ expiresAt: future() })
    storedSession.clear()
    useSession.getState().syncFromStorage()
    expect(useSession.getState()).toMatchObject({ session: null, endReason: 'signed_out' })
  })

  it('keeps the reason of a session that had already ended', () => {
    useSession.setState({ session: null, endReason: 'deleted' })
    useSession.getState().syncFromStorage()
    expect(useSession.getState().endReason).toBe('deleted')
  })
})
