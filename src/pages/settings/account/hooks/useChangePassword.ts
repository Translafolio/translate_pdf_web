import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import type { ChangePasswordFormValues } from '../models/changePasswordForm'

/** Changes the password. The server ends every other session, and this one goes on. */
export const useChangePassword = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordFormValues) =>
      unwrap(
        apiClient.PUT('/users/me/password', {
          body: { current_password: currentPassword, new_password: newPassword },
        }),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.currentUser, exact: true }),
  })
}
