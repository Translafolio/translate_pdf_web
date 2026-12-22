import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '../stores/useSession'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { isApiError } from '../utils/api/ApiError'

const deleteCurrentSession = () => unwrap(apiClient.DELETE('/sessions/current'))

/**
 * Ends the session on the server, which also removes its cookie, then locally.
 * If the server can't be reached the account's data still leaves the page, but
 * the cookie stays: a script can't remove it. The login page then says so.
 */
export const useSignOut = () => {
  const queryClient = useQueryClient()
  const end = useSession((state) => state.end)
  return useMutation({
    mutationFn: deleteCurrentSession,
    onSettled: (_data, error) => {
      queryClient.clear()
      const alreadyEnded = isApiError(error) && error.status === 401
      end(error && !alreadyEnded ? 'sign_out_failed' : 'signed_out')
    },
  })
}
