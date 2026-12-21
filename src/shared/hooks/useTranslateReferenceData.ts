import { useQuery } from '@tanstack/react-query'
import type { Language, LlmSettings } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { isApiError } from '../utils/api/ApiError'
import { queryKeys } from '../utils/api/queryKeys'

const byName = (a: Language, b: Language) => a.name.localeCompare(b.name)

/** Supported languages. They change only with a server upgrade. */
export const useLanguages = () =>
  useQuery({
    queryKey: queryKeys.languages,
    queryFn: async ({ signal }) => (await unwrap(apiClient.GET('/languages', { signal }))).toSorted(byName),
    staleTime: Number.POSITIVE_INFINITY,
  })

/** The saved model settings, or null when none are saved yet (404). */
export const useLlmSettings = () =>
  useQuery({
    queryKey: queryKeys.llmSettings,
    queryFn: async ({ signal }): Promise<LlmSettings | null> => {
      try {
        return await unwrap(apiClient.GET('/llm-settings', { signal }))
      } catch (error) {
        if (isApiError(error) && error.status === 404) return null
        throw error
      }
    },
  })
