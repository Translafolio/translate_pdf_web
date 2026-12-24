import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCreateExtraction } from '@/pages/tools/ocr/hooks/useCreateExtraction'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeExtraction } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('@tanstack/react-router', async (original) => ({ ...(await original<object>()), useNavigate: () => navigate }))

afterEach(() => {
  vi.restoreAllMocks()
  navigate.mockReset()
})

const options = { language: 'fr', document_type: 'document', ocr_engine: 'rapidocr', ocr_quality: 'medium', pages: null, no_cache: false } as const
const setup = () => {
  const { wrapper, queryClient } = createQueryWrapper()
  const setData = vi.spyOn(queryClient, 'setQueryData')
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  return { ...renderHook(() => useCreateExtraction(), { wrapper }), setData, invalidate }
}

describe('useCreateExtraction', () => {
  it('starts reading the document with the options', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(makeExtraction({ id: 'ext-5' })))
    const signal = new AbortController().signal
    const { result } = setup()
    await act(() => result.current.mutateAsync({ fileId: 'file-1', options, signal }))
    expect(post).toHaveBeenCalledWith('/files/{file_id}/text-extractions', expect.objectContaining({ params: { path: { file_id: 'file-1' } }, body: options, signal }))
  })

  it('keeps the extraction, and reloads the recent ones', async () => {
    const extraction = makeExtraction({ id: 'ext-5' })
    spyApi('POST').mockReturnValue(apiOk(extraction))
    const { result, setData, invalidate } = setup()
    await act(() => result.current.mutateAsync({ fileId: 'file-1', options }))
    expect(setData).toHaveBeenCalledWith(queryKeys.extraction('ext-5'), extraction)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.recentExtractions })
  })

  it('opens the page of the extraction, and stays busy until then', async () => {
    spyApi('POST').mockReturnValue(apiOk(makeExtraction({ id: 'ext-5' })))
    let open: () => void = () => undefined
    navigate.mockReturnValue(new Promise<void>((resolve) => (open = resolve)))
    const { result } = setup()
    let done = false
    act(() => void result.current.mutateAsync({ fileId: 'file-1', options }).then(() => (done = true)))
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: '/tools/ocr/$extractionId', params: { extractionId: 'ext-5' } }))
    expect(done).toBe(false)
    await act(async () => open())
    expect(done).toBe(true)
  })

  it('does not open anything when it failed', async () => {
    spyApi('POST').mockReturnValue(apiFailed(400, 'invalid_request'))
    const { result, setData, invalidate } = setup()
    await act(() => result.current.mutateAsync({ fileId: 'file-1', options }).catch(() => undefined))
    expect(navigate).not.toHaveBeenCalled()
    expect(setData).not.toHaveBeenCalled()
    expect(invalidate).not.toHaveBeenCalled()
  })
})
