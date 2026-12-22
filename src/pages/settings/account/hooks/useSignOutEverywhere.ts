import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '../../../../shared/stores/useSession'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'

/**
 * Ends all sessions of the account, this one included. Unlike an ordinary
 * sign-out it changes nothing here when it fails, as the others would go on.
 */
export const useSignOutEverywhere = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => unwrap(apiClient.DELETE('/sessions')),
    onSuccess: () => {
      queryClient.clear()
      useSession.getState().end('signed_out_everywhere')
    },
  })
}
