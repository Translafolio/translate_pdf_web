import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LlmCredential, LlmCredentialInput } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'

type SaveCredential = { id: string | null; input: LlmCredentialInput }

/** Creates a credential, or replaces one when `id` is set. */
export const useSaveCredential = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: SaveCredential) =>
      id
        ? unwrap(apiClient.PUT('/llm-credentials/{credential_id}', { params: { path: { credential_id: id } }, body: input }))
        : unwrap(apiClient.POST('/llm-credentials', { body: input })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.credentials }),
  })
}

/** Deletes a credential. Refused while the model settings use it (`credential_in_use`). */
export const useDeleteCredential = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credential: LlmCredential) =>
      unwrap(apiClient.DELETE('/llm-credentials/{credential_id}', { params: { path: { credential_id: credential.id } } })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.credentials }),
  })
}
