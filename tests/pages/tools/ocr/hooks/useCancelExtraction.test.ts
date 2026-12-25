import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCancelExtraction } from '@/pages/tools/ocr/hooks/useCancelExtraction'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeExtraction } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

afterEach(() => vi.restoreAllMocks())

const setup = () => {
  const { wrapper, queryClient } = createQueryWrapper()
  const setData = vi.spyOn(queryClient, 'setQueryData')
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const hook = renderHook(() => useCancelExtraction('ext-1'), { wrapper })
  return { ...hook, setData, invalidate }
}

describe('useCancelExtraction', () => {
  it('cancels the extraction', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(makeExtraction({ status: 'running' })))
    const { result } = setup()
    await act(() => result.current.mutateAsync())
    expect(post).toHaveBeenCalledWith('/text-extractions/{extraction_id}/cancel', expect.objectContaining({ params: { path: { extraction_id: 'ext-1' } } }))
  })

  it('reloads the recent extractions, and leaves a running one to its stream', async () => {
    spyApi('POST').mockReturnValue(apiOk(makeExtraction({ status: 'running' })))
    const { result, setData, invalidate } = setup()
    await act(() => result.current.mutateAsync())
    expect(setData).not.toHaveBeenCalled()
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.recentExtractions })
  })

  it('keeps the extraction when it was already settled', async () => {
    const canceled = makeExtraction({ id: 'ext-1', status: 'canceled' })
    spyApi('POST').mockReturnValue(apiOk(canceled))
    const { result, setData } = setup()
    await act(() => result.current.mutateAsync())
    expect(setData).toHaveBeenCalledWith(queryKeys.extraction('ext-1'), canceled)
  })

  it('reads the extraction again when it had finished already', async () => {
    spyApi('POST').mockReturnValue(apiFailed(409, 'run_finished'))
    const { result, invalidate } = setup()
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.extraction('ext-1') })
  })

  it('does not read it again for any other failure', async () => {
    spyApi('POST').mockReturnValue(apiFailed(500))
    const { result, invalidate } = setup()
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(invalidate).not.toHaveBeenCalled()
  })

  it('does not read it again for an error that is not the API’s', async () => {
    spyApi('POST').mockRejectedValue(new Error('offline'))
    const { result, invalidate } = setup()
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(invalidate).not.toHaveBeenCalled()
  })
})
