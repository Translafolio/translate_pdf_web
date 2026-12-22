import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'
import { useDebouncedValue } from './useDebouncedValue'

const PAGE_SIZE = 50
const SUGGESTIONS = 20
/** openapi.yaml: the `q` of the glossary lists. */
const MAX_SEARCH_LENGTH = 255

const searchParam = (text: string) => text.trim().slice(0, MAX_SEARCH_LENGTH) || undefined

/** Registered series by title, a page at a time. The text is looked for in every title of a series. */
export const useSeriesPages = (text: string) => {
  const q = searchParam(useDebouncedValue(text))
  return useInfiniteQuery({
    queryKey: queryKeys.seriesPages(q),
    queryFn: ({ pageParam, signal }) =>
      unwrap(apiClient.GET('/series', { params: { query: { q, limit: PAGE_SIZE, offset: pageParam } }, signal })),
    initialPageParam: 0,
    getNextPageParam: (page) => page.next_offset ?? undefined,
    placeholderData: keepPreviousData,
  })
}

/** A few series whose titles have this text, for a field that takes any title. */
export const useSeriesSuggestions = (text: string) => {
  const q = searchParam(useDebouncedValue(text))
  const query = useQuery({
    queryKey: queryKeys.seriesSuggestions(q),
    queryFn: ({ signal }) => unwrap(apiClient.GET('/series', { params: { query: { q, limit: SUGGESTIONS } }, signal })),
    placeholderData: keepPreviousData,
  })
  return query.data?.items ?? []
}

/** The terms of a series, a page at a time. The text is looked for in terms and translations. */
export const useGlossaryTermPages = (series: string, text: string) => {
  const q = searchParam(useDebouncedValue(text))
  return useInfiniteQuery({
    queryKey: queryKeys.glossaryTermPages(series, q),
    queryFn: ({ pageParam, signal }) =>
      unwrap(apiClient.GET('/glossary-terms', { params: { query: { series, q, limit: PAGE_SIZE, offset: pageParam } }, signal })),
    initialPageParam: 0,
    getNextPageParam: (page) => page.next_offset ?? undefined,
    placeholderData: keepPreviousData,
  })
}
