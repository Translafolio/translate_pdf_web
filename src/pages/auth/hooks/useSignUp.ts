import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Session, SignUp } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { createSession, useStartSession } from './useSignIn'

/** The account always exists on success; signing in right after can still fail. */
export type SignUpResult = { session: Session } | { session: null; signInError: unknown }

const createAccountAndSignIn = async (signUp: SignUp): Promise<SignUpResult> => {
  await unwrap(apiClient.POST('/users', { body: signUp }))
  try {
    return { session: await createSession({ username: signUp.username, password: signUp.password }) }
  } catch (signInError) {
    return { session: null, signInError }
  }
}

/** Creates the account, then signs in with the same credentials. */
export const useSignUp = () => {
  const queryClient = useQueryClient()
  const startSession = useStartSession()
  return useMutation({
    mutationFn: createAccountAndSignIn,
    onSuccess: (result) => {
      if (!result.session) return
      queryClient.clear()
      startSession(result.session)
    },
  })
}
