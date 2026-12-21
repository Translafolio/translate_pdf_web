import { skipToken, useQuery } from '@tanstack/react-query'
import type { LlmProvider } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'

/** Chat models LiteLLM knows for a provider. They change only with a server upgrade. */
export const useKnownModels = (provider: LlmProvider | null) =>
  useQuery({
    queryKey: queryKeys.knownModels(provider ?? ''),
    queryFn: provider
      ? ({ signal }) => unwrap(apiClient.GET('/llm-models', { params: { query: { provider } }, signal }))
      : skipToken,
    staleTime: Number.POSITIVE_INFINITY,
  })
