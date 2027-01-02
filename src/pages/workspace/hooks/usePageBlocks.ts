import { useQuery } from '@tanstack/react-query'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'

/** The text blocks of one translated page, in reading order. Loads once `enabled`. */
export const usePageBlocks = (runId: string, page: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.pageBlocks(runId, page),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/runs/{run_id}/pages/{page}/blocks', { params: { path: { run_id: runId, page } }, signal }),
      ),
    enabled,
    // Edits update the cache directly, so the list never needs refetching on focus.
    staleTime: Number.POSITIVE_INFINITY,
  })
