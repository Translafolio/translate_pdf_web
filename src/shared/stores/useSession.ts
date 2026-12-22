import { create } from 'zustand'
import type { StoredSession } from '../models/session'
import { storedSession } from '../utils/storage/storedSession'

/** Why the last session ended. The login page explains all but an ordinary sign-out. */
export type SessionEndReason = 'signed_out' | 'signed_out_everywhere' | 'sign_out_failed' | 'expired' | 'deleted'

type SessionState = {
  session: StoredSession | null
  endReason: SessionEndReason | null
  /** Saves a new session (after sign-in) and makes it current. */
  start: (session: StoredSession) => void
  /** Forgets the session locally. Signing out on the server is the caller's job. */
  end: (reason: SessionEndReason) => void
  /** Re-reads storage, for changes made by another tab. */
  syncFromStorage: () => void
}

/**
 * The signed-in session, shared across routes. Storage (storedSession) is the
 * source of truth so that every tab agrees; this store mirrors it for React.
 */
export const useSession = create<SessionState>((set) => ({
  session: storedSession.get(),
  endReason: null,
  start: (session) => {
    storedSession.set(session)
    set({ session, endReason: null })
  },
  end: (reason) => {
    storedSession.clear()
    set({ session: null, endReason: reason })
  },
  syncFromStorage: () => {
    const session = storedSession.get()
    set((state) => {
      if (session) return { session, endReason: null }
      return { session: null, endReason: state.session ? 'signed_out' : state.endReason }
    })
  },
}))
