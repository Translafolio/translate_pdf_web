import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiOk, createQueryWrapper } from '@support/queryWrapper'
import { apiClient } from '@/shared/utils/api/apiClient'
import * as downloads from '@/shared/utils/api/downloadPdf'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { useDeleteFile, useDocumentDownloads } from '@/shared/hooks/useFileActions'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useDocumentDownloads', () => {
  it('downloads the original and the translation, with readable names', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    const { result } = renderHook(() => useDocumentDownloads())
    await act(() => result.current.original(makeFile({ id: 'a/b', name: 'book.pdf' })))
    await act(() => result.current.translation(makeFile({ name: 'book.pdf' }), makeRun({ id: 'r 1' })))
    expect(download.mock.calls).toEqual([
      ['/files/a%2Fb/content', 'book.pdf'],
      ['/runs/r%201/result', 'book (EN).pdf'],
    ])
    expect(result.current.error).toBeNull()
  })

  it('keeps why a download failed, until cleared', async () => {
    vi.spyOn(downloads, 'downloadPdf').mockRejectedValue(new TypeError('offline'))
    const { result } = renderHook(() => useDocumentDownloads())
    await act(() => result.current.original(makeFile()))
    expect(result.current.error).toBeTruthy()
    act(() => result.current.clearError())
    expect(result.current.error).toBeNull()
  })
})

describe('useDeleteFile', () => {
  it('deletes the file and refreshes what showed it', async () => {
    const del = spy('DELETE', apiOk(undefined))
    const { queryClient, wrapper } = createQueryWrapper()
    queryClient.setQueryData(queryKeys.thumbnail('file-1'), 'x')
    queryClient.setQueryData(queryKeys.file('file-1'), makeFile())
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useDeleteFile(), { wrapper })
    await act(() => result.current.mutateAsync(makeFile()))
    expect(del).toHaveBeenCalledWith('/files/{file_id}', { params: { path: { file_id: 'file-1' } } })
    expect(queryClient.getQueryData(queryKeys.thumbnail('file-1'))).toBeUndefined()
    expect(invalidate).toHaveBeenCalledTimes(3)
  })
})
