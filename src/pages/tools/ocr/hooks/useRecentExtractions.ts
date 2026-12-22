import { useInfiniteQuery } from '@tanstack/react-query'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { isExtractionSettled } from '../utils/extractionEvents'

const PAGE_SIZE = 10
const ACTIVE_REFRESH_MS = 5_000

/** The account's text extractions, newest first, refreshed while any is unfinished. */
export const useRecentExtractions = () =>
  useInfiniteQuery({
    queryKey: queryKeys.recentExtractions,
    queryFn: ({ pageParam, signal }) =>
      unwrap(
        apiClient.GET('/text-extractions', { params: { query: { limit: PAGE_SIZE, cursor: pageParam } }, signal }),
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    refetchInterval: ({ state }) =>
      state.data?.pages.some((page) => page.items.some((item) => !isExtractionSettled(item)))
        ? ACTIVE_REFRESH_MS
        : false,
  })
