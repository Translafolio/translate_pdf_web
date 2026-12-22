import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { GlossaryTerm, Series } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'

/** Registers a series or adds titles to it. */
export const useSaveSeries = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (series: Series) => unwrap(apiClient.POST('/series', { body: series })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.glossary }),
  })
}

/** Saves a term and its translations, and registers its series when it is new. */
export const useSaveGlossaryTerm = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (term: GlossaryTerm) => unwrap(apiClient.POST('/glossary-terms', { body: term })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.glossary }),
  })
}
