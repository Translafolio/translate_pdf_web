import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '../../../../shared/hooks/useCurrentUser'
import type { GlossaryTerm, Series } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { savedGlossaryStorage } from '../utils/savedGlossaryStorage'

/** Registers a series or adds titles to it, then lists it under "Saved on this device". */
export const useSaveSeries = () => {
  const queryClient = useQueryClient()
  const userId = useCurrentUser().data?.id ?? null
  return useMutation({
    mutationFn: (series: Series) => unwrap(apiClient.POST('/series', { body: series })),
    onSuccess: (_, series) => {
      if (!userId) return
      savedGlossaryStorage.recordSeries(userId, series)
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedGlossary(userId) })
    },
  })
}

/** Saves a term and its translations, then lists it under "Saved on this device". */
export const useSaveGlossaryTerm = () => {
  const queryClient = useQueryClient()
  const userId = useCurrentUser().data?.id ?? null
  return useMutation({
    mutationFn: (term: GlossaryTerm) => unwrap(apiClient.POST('/glossary-terms', { body: term })),
    onSuccess: (_, term) => {
      if (!userId) return
      savedGlossaryStorage.recordTerm(userId, term)
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedGlossary(userId) })
    },
  })
}
