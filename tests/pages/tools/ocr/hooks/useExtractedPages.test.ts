import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useExtractedPages } from '@/pages/tools/ocr/hooks/useExtractedPages'
import { mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

afterEach(() => vi.restoreAllMocks())

const pages = (from: number, count: number) => Array.from({ length: count }, (_, index) => ({ page: from + index, text: `p${from + index}` }))

describe('useExtractedPages', () => {
  it('reads the first 25 pages', async () => {
    const get = mockGet({ '/text-extractions/{extraction_id}/pages': pages(1, 25) })
    const { result } = renderHook(() => useExtractedPages('ext-1'), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data?.pages).toEqual([pages(1, 25)])
    expect(get).toHaveBeenCalledWith('/text-extractions/{extraction_id}/pages', expect.objectContaining({ params: { path: { extraction_id: 'ext-1' }, query: { after: 0, limit: 25 } } }))
  })

  it('reads on from the last page it has, while pages come full', async () => {
    mockGet({ '/text-extractions/{extraction_id}/pages': (init) => (init.params.query.after === 0 ? pages(1, 25) : pages(26, 3)) })
    const { result } = renderHook(() => useExtractedPages('ext-1'), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.hasNextPage).toBe(true))
    await result.current.fetchNextPage()
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2))
    expect(result.current.data?.pages[1]).toEqual(pages(26, 3))
    expect(result.current.hasNextPage).toBe(false)
  })

  it('has no more after a short page', async () => {
    mockGet({ '/text-extractions/{extraction_id}/pages': pages(1, 3) })
    const { result } = renderHook(() => useExtractedPages('ext-1'), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.hasNextPage).toBe(false)
  })
})
