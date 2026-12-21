import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LlmSettings } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'

/** Replaces the model of each step. The cache holds the saved settings right away. */
export const useSaveLlmSettings = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: LlmSettings) => unwrap(apiClient.PUT('/llm-settings', { body: settings })),
    onSuccess: (saved) => queryClient.setQueryData(queryKeys.llmSettings, saved),
  })
}
