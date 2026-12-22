import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { isExtractionSettled } from '../utils/extractionEvents'

/** Cancels an extraction. A running one stops shortly after, which its stream tells. */
export const useCancelExtraction = (extractionId: string) => {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.extraction(extractionId)
  return useMutation({
    mutationFn: () =>
      unwrap(
        apiClient.POST('/text-extractions/{extraction_id}/cancel', {
          params: { path: { extraction_id: extractionId } },
        }),
      ),
    onSuccess: (extraction) => {
      if (isExtractionSettled(extraction)) queryClient.setQueryData(queryKey, extraction)
      void queryClient.invalidateQueries({ queryKey: queryKeys.recentExtractions })
    },
    onError: (error) => {
      if (isApiError(error) && error.code === 'run_finished') void queryClient.invalidateQueries({ queryKey })
    },
  })
}
