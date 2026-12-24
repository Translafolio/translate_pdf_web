import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDeleteExtraction } from '@/pages/tools/ocr/hooks/useDeleteExtraction'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))
vi.mock('@tanstack/react-router', async (original) => ({ ...(await original<object>()), useNavigate: () => navigate }))

afterEach(() => {
  vi.restoreAllMocks()
  navigate.mockReset()
})

const setup = () => {
  const { wrapper, queryClient } = createQueryWrapper()
  const remove = vi.spyOn(queryClient, 'removeQueries')
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  return { ...renderHook(() => useDeleteExtraction('ext-1'), { wrapper }), remove, invalidate }
}

describe('useDeleteExtraction', () => {
  it('deletes the extraction', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(null))
    const { result } = setup()
    await act(() => result.current.mutateAsync())
    expect(del).toHaveBeenCalledWith('/text-extractions/{extraction_id}', expect.objectContaining({ params: { path: { extraction_id: 'ext-1' } } }))
  })

  it('leaves its page first, then forgets it, and reloads the lists', async () => {
    spyApi('DELETE').mockReturnValue(apiOk(null))
    const order: string[] = []
    navigate.mockImplementation(async () => void order.push('navigate'))
    const { result, remove, invalidate } = setup()
    remove.mockImplementation(() => void order.push('remove'))
    await act(() => result.current.mutateAsync())
    expect(navigate).toHaveBeenCalledWith({ to: '/tools/ocr', replace: true })
    expect(order).toEqual(['navigate', 'remove', 'remove', 'remove'])
    expect(remove).toHaveBeenCalledWith({ queryKey: queryKeys.extraction('ext-1') })
    expect(remove).toHaveBeenCalledWith({ queryKey: queryKeys.extractedPages('ext-1') })
    expect(remove).toHaveBeenCalledWith({ queryKey: queryKeys.extractedText('ext-1') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.recentExtractions })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.storageUsage })
  })

  it('stays where it is when it failed', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(500))
    const { result, remove, invalidate } = setup()
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(navigate).not.toHaveBeenCalled()
    expect(remove).not.toHaveBeenCalled()
    expect(invalidate).not.toHaveBeenCalled()
  })
})
