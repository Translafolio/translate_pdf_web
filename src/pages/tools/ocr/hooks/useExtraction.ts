import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { TextExtraction } from '../../../../shared/models/api'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { isExtractionSettled } from '../utils/extractionEvents'
import { followExtraction } from '../utils/followExtraction'
import { readExtraction } from '../utils/readExtraction'

/** One text extraction, followed live until it settles. */
export const useExtraction = (extractionId: string) => {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.extraction(extractionId),
    queryFn: ({ signal }) => readExtraction(extractionId, signal),
  })
  const unfinished = query.data !== undefined && !isExtractionSettled(query.data)

  useEffect(() => {
    const queryKey = queryKeys.extraction(extractionId)
    const initial = queryClient.getQueryData<TextExtraction>(queryKey)
    if (!unfinished || !initial) return
    return followExtraction({
      initial,
      onExtraction: (extraction) => {
        queryClient.setQueryData(queryKey, extraction)
        if (isExtractionSettled(extraction)) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.recentExtractions })
          void queryClient.invalidateQueries({ queryKey: queryKeys.tokenUsage })
          void queryClient.invalidateQueries({ queryKey: queryKeys.storageUsage })
        }
      },
      // Reading it again answers 404, which the page explains.
      onGone: () => void queryClient.resetQueries({ queryKey }),
    })
  }, [extractionId, unfinished, queryClient])

  return query
}
