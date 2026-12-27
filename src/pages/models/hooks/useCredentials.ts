import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LlmCredential, LlmCredentialInput } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'

type SaveCredential = { id: string | null; input: LlmCredentialInput; models?: string[] }

/** Creates a credential, or replaces one when `id` is set. */
export const useSaveCredential = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: SaveCredential) =>
      id
        ? unwrap(apiClient.PUT('/llm-credentials/{credential_id}', { params: { path: { credential_id: id } }, body: input }))
        : unwrap(apiClient.POST('/llm-credentials', { body: input })),
    onSuccess: (saved, { models }) => {
      if (models) queryClient.setQueryData(queryKeys.credentialModels(saved), models)
      void queryClient.invalidateQueries({ queryKey: queryKeys.credentials })
    },
  })
}

/** Checks the draft without saving it or refreshing the credential list. */
export const useTestConnection = (credential: LlmCredential | null) => {
  const queryClient = useQueryClient()
  return useMutation({
    gcTime: 0,
    mutationFn: ({ id, input }: SaveCredential) =>
      unwrap(apiClient.POST('/llm-credentials/test', {
        params: { query: { credential_id: id ?? undefined } },
        body: input,
      })),
    onSuccess: (result, { input }) => {
      // An edited draft must never replace another server's saved suggestions.
      if (credential && input.provider === credential.provider &&
          (input.provider === 'ollama' || (input.provider === 'openai' && input.base_url)) &&
          input.base_url === credential.base_url && input.verify_tls === credential.verify_tls && !input.api_key) {
        queryClient.setQueryData(queryKeys.credentialModels(credential), result.connected ? result.models : null)
      }
    },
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
