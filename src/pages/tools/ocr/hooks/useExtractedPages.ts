import { useInfiniteQuery } from '@tanstack/react-query'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { readPagesAfter } from '../utils/readExtraction'

/** Enough to fill a screen, few enough to show at once. */
const PAGE_SIZE = 25

/** The text of a completed extraction, some pages at a time. It never changes. */
export const useExtractedPages = (extractionId: string) =>
  useInfiniteQuery({
    queryKey: queryKeys.extractedPages(extractionId),
    queryFn: ({ pageParam, signal }) => readPagesAfter(extractionId, pageParam, PAGE_SIZE, signal),
    initialPageParam: 0,
    getNextPageParam: (pages) => (pages.length === PAGE_SIZE ? pages.at(-1)?.page : undefined),
    staleTime: Number.POSITIVE_INFINITY,
  })
