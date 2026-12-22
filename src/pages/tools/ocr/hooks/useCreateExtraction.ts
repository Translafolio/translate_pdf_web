import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { TextExtractionOptions } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'

export type NewExtraction = { fileId: string; options: TextExtractionOptions; signal?: AbortSignal }

/** Starts reading a document and opens the extraction's own page. */
export const useCreateExtraction = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: ({ fileId, options, signal }: NewExtraction) =>
      unwrap(
        apiClient.POST('/files/{file_id}/text-extractions', {
          params: { path: { file_id: fileId } },
          body: options,
          signal,
        }),
      ),
    onSuccess: (extraction) => {
      queryClient.setQueryData(queryKeys.extraction(extraction.id), extraction)
      void queryClient.invalidateQueries({ queryKey: queryKeys.recentExtractions })
      // Waits for the page, so the form stays busy until it is gone.
      return navigate({ to: '/tools/ocr/$extractionId', params: { extractionId: extraction.id } })
    },
  })
}
