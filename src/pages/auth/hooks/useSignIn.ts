import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Login, Session } from '../../../shared/models/api'
import { useSession } from '../../../shared/stores/useSession'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'

export type SignInRequest = Omit<Login, 'remember_me'> & { remember_me?: boolean }

/**
 * `remember_me` is sent only when true: servers from before it existed reject
 * unknown fields, and leaving it out means the same as false. The generated
 * type marks it required only because the contract gives it a default.
 */
export const createSession = (login: SignInRequest): Promise<Session> =>
  unwrap(apiClient.POST('/sessions', { body: login as Login }))

/** Makes a session from the API current. */
export const useStartSession = () => {
  const start = useSession((state) => state.start)
  return (session: Session) => start({ token: session.token, expiresAt: session.expires_at })
}

/**
 * Signs in and makes the new session current. Cached data belonged to whoever
 * was here before, so it is dropped. Navigation is the caller's job.
 */
export const useSignIn = () => {
  const queryClient = useQueryClient()
  const startSession = useStartSession()
  return useMutation({
    mutationFn: createSession,
    onSuccess: (session) => {
      queryClient.clear()
      startSession(session)
    },
  })
}
