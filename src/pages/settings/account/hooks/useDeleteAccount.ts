import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '../../../../shared/stores/useSession'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'

/**
 * Deletes the account after the password is typed again. Its cached data goes
 * at once, and the session ends here too, which takes the browser to sign-in
 * with a notice.
 */
export const useDeleteAccount = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) => unwrap(apiClient.POST('/users/me/delete', { body: { password } })),
    onSuccess: () => {
      queryClient.clear()
      useSession.getState().end('deleted')
    },
  })
}
