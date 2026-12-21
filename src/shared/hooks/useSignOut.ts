import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '../stores/useSession'
import { apiClient, unwrap } from '../utils/api/apiClient'

const deleteCurrentSession = () => unwrap(apiClient.DELETE('/sessions/current'))

/**
 * Ends the session on the server, then locally. The local session ends even
 * if the server can't be reached, so signing out always works on this device.
 * The account's cached data goes with it.
 */
export const useSignOut = () => {
  const queryClient = useQueryClient()
  const end = useSession((state) => state.end)
  return useMutation({
    mutationFn: deleteCurrentSession,
    onSettled: () => {
      queryClient.clear()
      end('signed_out')
    },
  })
}
