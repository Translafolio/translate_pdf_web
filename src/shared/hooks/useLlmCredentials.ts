import { useQuery } from '@tanstack/react-query'
import type { LlmCredential } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'

const byName = (a: LlmCredential, b: LlmCredential) => a.name.localeCompare(b.name)

/** Your stored LLM credentials, by name. */
export const useLlmCredentials = () =>
  useQuery({
    queryKey: queryKeys.credentials,
    queryFn: async ({ signal }) => (await unwrap(apiClient.GET('/llm-credentials', { signal }))).toSorted(byName),
  })
