import { skipToken, useQuery } from '@tanstack/react-query'
import type { LlmCredential } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'

/** One shared request per saved Ollama credential, including after a page reload. */
export const useOllamaModels = (credential: LlmCredential | null) =>
  useQuery({
    queryKey: queryKeys.ollamaModels(credential),
    queryFn: credential
      ? async ({ signal }) => {
          const { id, name, provider, base_url, verify_tls } = credential
          const result = await unwrap(apiClient.POST('/llm-credentials/test', {
            params: { query: { credential_id: id } },
            body: { name, provider, base_url, verify_tls, api_key: null },
            signal,
          }))
          return result.connected ? result.models : null
        }
      : skipToken,
    staleTime: 60_000,
    retry: false,
  })
