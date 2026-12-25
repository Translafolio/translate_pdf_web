import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRecentExtractions } from '@/pages/tools/ocr/hooks/useRecentExtractions'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeExtraction } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

afterEach(() => vi.restoreAllMocks())

/** How often the query asks to be refreshed, given what it holds. */
const refreshOf = (queryClient: ReturnType<typeof createQueryWrapper>['queryClient'], items: ReturnType<typeof makeExtraction>[]) => {
  const options = queryClient.getQueryCache().find({ queryKey: queryKeys.recentExtractions })?.observers[0]?.options
  const refetchInterval = options?.refetchInterval as (query: { state: { data: unknown } }) => number | false
  return refetchInterval({ state: { data: { pages: [{ items }] } } })
}

describe('useRecentExtractions', () => {
  it('reads the first 10, newest first', async () => {
    const get = mockGet({ '/text-extractions': { items: [makeExtraction({ id: 'a' })], next_cursor: null } })
    const { result } = renderHook(() => useRecentExtractions(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data?.pages[0]?.items.map((item) => item.id)).toEqual(['a'])
    expect(get).toHaveBeenCalledWith('/text-extractions', expect.objectContaining({ params: { query: { limit: 10, cursor: undefined } } }))
    expect(result.current.hasNextPage).toBe(false)
  })

  it('reads the next ones from the cursor', async () => {
    const get = mockGet({ '/text-extractions': (init) => (init.params.query.cursor ? { items: [makeExtraction({ id: 'b' })], next_cursor: null } : { items: [makeExtraction({ id: 'a' })], next_cursor: 'c1' }) })
    const { result } = renderHook(() => useRecentExtractions(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.hasNextPage).toBe(true))
    await result.current.fetchNextPage()
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2))
    expect(get).toHaveBeenLastCalledWith('/text-extractions', expect.objectContaining({ params: { query: { limit: 10, cursor: 'c1' } } }))
  })

  it('refreshes every 5 seconds while an extraction is unfinished', async () => {
    mockGet({ '/text-extractions': { items: [makeExtraction({ status: 'running' })], next_cursor: null } })
    const { wrapper, queryClient } = createQueryWrapper()
    const { result } = renderHook(() => useRecentExtractions(), { wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(refreshOf(queryClient, [makeExtraction({ status: 'completed' }), makeExtraction({ status: 'queued' })])).toBe(5_000)
    expect(refreshOf(queryClient, [makeExtraction({ status: 'running' })])).toBe(5_000)
  })

  it('does not refresh when all are settled, or when there are none', async () => {
    mockGet({ '/text-extractions': { items: [], next_cursor: null } })
    const { wrapper, queryClient } = createQueryWrapper()
    const { result } = renderHook(() => useRecentExtractions(), { wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(refreshOf(queryClient, [makeExtraction({ status: 'completed' }), makeExtraction({ status: 'failed' })])).toBe(false)
    expect(refreshOf(queryClient, [])).toBe(false)
  })

  it('does not refresh before it has read anything', async () => {
    mockGet({ '/text-extractions': { items: [], next_cursor: null } })
    const { wrapper, queryClient } = createQueryWrapper()
    renderHook(() => useRecentExtractions(), { wrapper })
    const options = queryClient.getQueryCache().find({ queryKey: queryKeys.recentExtractions })?.observers[0]?.options
    const refetchInterval = options?.refetchInterval as (query: { state: { data: undefined } }) => unknown
    expect(refetchInterval({ state: { data: undefined } })).toBe(false)
  })
})
