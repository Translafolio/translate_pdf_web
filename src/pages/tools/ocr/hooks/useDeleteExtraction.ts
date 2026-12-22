import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'

/** Deletes an extraction with its text, and leaves its page. The document stays. */
export const useDeleteExtraction = (extractionId: string) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () =>
      unwrap(
        apiClient.DELETE('/text-extractions/{extraction_id}', {
          params: { path: { extraction_id: extractionId } },
        }),
      ),
    onSuccess: async () => {
      // Leave first: without its data, the page would read the extraction again and find nothing.
      await navigate({ to: '/tools/ocr', replace: true })
      queryClient.removeQueries({ queryKey: queryKeys.extraction(extractionId) })
      queryClient.removeQueries({ queryKey: queryKeys.extractedPages(extractionId) })
      queryClient.removeQueries({ queryKey: queryKeys.extractedText(extractionId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.recentExtractions })
      void queryClient.invalidateQueries({ queryKey: queryKeys.storageUsage })
    },
  })
}
