import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePageBlocks } from '@/pages/workspace/hooks/usePageBlocks'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { createQueryWrapper } from '@support/queryWrapper'
import { Failure, mockGet } from '@support/mockApi'
import { makeBlock } from '@support/factories'

describe('usePageBlocks', () => {
  it('loads the blocks of one page of a run', async () => {
    const get = mockGet({ '/runs/{run_id}/pages/{page}/blocks': [makeBlock(2, 1)] })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => usePageBlocks('run-1', 2, true), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual([makeBlock(2, 1)]))
    expect(get).toHaveBeenCalledWith(
      '/runs/{run_id}/pages/{page}/blocks',
      expect.objectContaining({ params: { path: { run_id: 'run-1', page: 2 } } }),
    )
  })

  it('waits until it is enabled', async () => {
    const get = mockGet({ '/runs/{run_id}/pages/{page}/blocks': [] })
    const { wrapper } = createQueryWrapper()
    const { result, rerender } = renderHook(({ enabled }) => usePageBlocks('run-1', 1, enabled), {
      wrapper,
      initialProps: { enabled: false },
    })
    expect(result.current.isPending).toBe(true)
    expect(get).not.toHaveBeenCalled()
    rerender({ enabled: true })
    await waitFor(() => expect(result.current.data).toEqual([]))
  })

  it('keeps the page in the cache under its key, and never goes stale', async () => {
    mockGet({ '/runs/{run_id}/pages/{page}/blocks': [makeBlock(1, 1)] })
    const { wrapper, queryClient } = createQueryWrapper()
    const { result } = renderHook(() => usePageBlocks('run-1', 1, true), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(queryClient.getQueryData(queryKeys.pageBlocks('run-1', 1))).toEqual([makeBlock(1, 1)])
    expect(queryClient.getQueryState(queryKeys.pageBlocks('run-1', 1))?.isInvalidated).toBe(false)
    expect(queryClient.getQueryCache().find({ queryKey: queryKeys.pageBlocks('run-1', 1) })?.isStale()).toBe(false)
  })

  it('reports a failure', async () => {
    mockGet({ '/runs/{run_id}/pages/{page}/blocks': new Failure(500) })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => usePageBlocks('run-1', 1, true), { wrapper })
    await waitFor(() => expect(result.current.error).not.toBeNull())
  })
})
