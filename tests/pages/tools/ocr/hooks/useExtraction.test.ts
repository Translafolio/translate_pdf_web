import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useExtraction } from '@/pages/tools/ocr/hooks/useExtraction'
import * as following from '@/pages/tools/ocr/utils/followExtraction'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeExtraction } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

const stop = vi.fn()
let followed: Parameters<typeof following.followExtraction>[0] | null = null

beforeEach(() => {
  stop.mockReset()
  followed = null
  vi.spyOn(following, 'followExtraction').mockImplementation((options) => {
    followed = options
    return stop
  })
})
afterEach(() => vi.restoreAllMocks())

const setup = (extraction = makeExtraction({ id: 'ext-1', status: 'running' })) => {
  mockGet({ '/text-extractions/{extraction_id}': extraction })
  const { wrapper, queryClient } = createQueryWrapper()
  queryClient.setQueryDefaults(queryKeys.extraction('ext-1'), { gcTime: Number.POSITIVE_INFINITY })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  return { ...renderHook(() => useExtraction('ext-1'), { wrapper }), queryClient, invalidate }
}

describe('useExtraction', () => {
  it('reads the extraction', async () => {
    const { result } = setup(makeExtraction({ id: 'ext-1', status: 'completed' }))
    await waitFor(() => expect(result.current.data?.id).toBe('ext-1'))
  })

  it('follows an unfinished extraction from what was read', async () => {
    const { result } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    expect(followed?.initial).toBe(result.current.data)
  })

  it('does not follow a settled one', async () => {
    const { result } = setup(makeExtraction({ id: 'ext-1', status: 'completed' }))
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(followed).toBeNull()
  })

  it('does not follow before it has read it', () => {
    setup()
    expect(followed).toBeNull()
  })

  it('keeps each state of the extraction, without reloading anything while it runs', async () => {
    const { queryClient, invalidate } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    const progress = makeExtraction({ id: 'ext-1', status: 'running', completed_pages: 3 })
    followed?.onExtraction(progress)
    expect(queryClient.getQueryData(queryKeys.extraction('ext-1'))).toEqual(progress)
    expect(invalidate).not.toHaveBeenCalled()
  })

  it('reloads what depends on it once it settles', async () => {
    const { invalidate } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    followed?.onExtraction(makeExtraction({ id: 'ext-1', status: 'completed' }))
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.recentExtractions })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.tokenUsage })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.storageUsage })
  })

  it('stops following once it settles', async () => {
    const { result } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    followed?.onExtraction(makeExtraction({ id: 'ext-1', status: 'completed' }))
    await waitFor(() => expect(stop).toHaveBeenCalledTimes(1))
    expect(result.current.data?.status).toBe('completed')
  })

  it('stops following when it is no longer shown', async () => {
    const { unmount } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    unmount()
    expect(stop).toHaveBeenCalledTimes(1)
  })

  it('reads it again when it is gone, to find out', async () => {
    const { queryClient } = setup()
    await waitFor(() => expect(followed).not.toBeNull())
    const reset = vi.spyOn(queryClient, 'resetQueries')
    followed?.onGone()
    expect(reset).toHaveBeenCalledWith({ queryKey: queryKeys.extraction('ext-1') })
  })

  it('fails when the extraction does not exist', async () => {
    mockGet({ '/text-extractions/{extraction_id}': new Failure(404, 'not_found') })
    const { result } = renderHook(() => useExtraction('ext-1'), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(followed).toBeNull()
  })
})
