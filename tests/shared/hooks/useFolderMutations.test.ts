import { act, renderHook } from '@testing-library/react'
import type { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { createQueryWrapper } from '@support/queryWrapper'
import type { Folder, PdfFile } from '@/shared/models/api'
import * as folderApi from '@/shared/utils/api/folders'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { useDeleteFolder, useMoveFile, useSaveFolder } from '@/shared/hooks/useFolderMutations'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('folder mutations', () => {
  const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder
  const withFolders = (...folders: Folder[]) => {
    const wrapper = createQueryWrapper()
    // Nothing observes these queries, so they must outlive a garbage collection.
    wrapper.queryClient.setDefaultOptions({ queries: { retry: false, gcTime: Infinity } })
    wrapper.queryClient.setQueryData(queryKeys.folders, folders)
    vi.spyOn(wrapper.queryClient, 'invalidateQueries').mockResolvedValue(undefined)
    return wrapper
  }
  const foldersOf = (queryClient: QueryClient) =>
    queryClient.getQueryData<Folder[]>(queryKeys.folders)!.map((f) => f.name)

  describe('useSaveFolder', () => {
    it('creates a folder and keeps the list sorted', async () => {
      vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f2', 'alpha'))
      const { queryClient, wrapper } = withFolders(folder('f1', 'Beta'))
      const { result } = renderHook(() => useSaveFolder(), { wrapper })
      await act(() => result.current.mutateAsync({ id: null, name: 'alpha' }))
      expect(foldersOf(queryClient)).toEqual(['alpha', 'Beta'])
    })

    it('renames a folder', async () => {
      const rename = vi.spyOn(folderApi, 'renameFolder').mockResolvedValue(folder('f1', 'Zed'))
      const { queryClient, wrapper } = withFolders(folder('f1', 'Beta'), folder('f2', 'Cat'))
      const { result } = renderHook(() => useSaveFolder(), { wrapper })
      await act(() => result.current.mutateAsync({ id: 'f1', name: 'Zed' }))
      expect(rename).toHaveBeenCalledWith('f1', 'Zed')
      expect(foldersOf(queryClient)).toEqual(['Cat', 'Zed'])
    })

    it('does not touch a list that was never loaded', async () => {
      vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f2', 'a'))
      const { queryClient, wrapper } = createQueryWrapper()
      const { result } = renderHook(() => useSaveFolder(), { wrapper })
      await act(() => result.current.mutateAsync({ id: null, name: 'a' }))
      expect(queryClient.getQueryData(queryKeys.folders)).toBeUndefined()
    })

    it('fetches the list again when the folder was deleted elsewhere, and only then', async () => {
      const { ApiError } = await import('@/shared/utils/api/ApiError')
      const { queryClient, wrapper } = withFolders(folder('f1', 'Beta'))
      const rename = vi.spyOn(folderApi, 'renameFolder').mockRejectedValue(new ApiError(404, null, null))
      const { result } = renderHook(() => useSaveFolder(), { wrapper })
      await act(() => result.current.mutateAsync({ id: 'f1', name: 'x' }).catch(() => undefined))
      expect(queryClient.invalidateQueries).toHaveBeenCalledTimes(1)

      rename.mockRejectedValue(new ApiError(409, null, null))
      await act(() => result.current.mutateAsync({ id: 'f1', name: 'x' }).catch(() => undefined))
      expect(queryClient.invalidateQueries).toHaveBeenCalledTimes(1)
    })
  })

  it('deletes a folder and unsorts its documents', async () => {
    vi.spyOn(folderApi, 'deleteFolder').mockResolvedValue(undefined)
    const { queryClient, wrapper } = withFolders(folder('f1', 'A'), folder('f2', 'B'))
    queryClient.setQueryData(queryKeys.allFiles, [
      makeFile({ id: 'x', folder_id: 'f1' }),
      makeFile({ id: 'y', folder_id: 'f2' }),
    ])
    const { result } = renderHook(() => useDeleteFolder(), { wrapper })
    await act(() => result.current.mutateAsync(folder('f1', 'A')))
    expect(foldersOf(queryClient)).toEqual(['B'])
    expect(queryClient.getQueryData<PdfFile[]>(queryKeys.allFiles)!.map((f) => f.folder_id)).toEqual([null, 'f2'])
  })

  describe('useMoveFile', () => {
    it('moves a file and moves the counts with it', async () => {
      const moved = makeFile({ id: 'x', folder_id: 'f2' })
      vi.spyOn(folderApi, 'moveFile').mockResolvedValue(moved)
      const { queryClient, wrapper } = withFolders(folder('f1', 'A', 1), folder('f2', 'B', 0), folder('f3', 'C', 5))
      queryClient.setQueryData(queryKeys.allFiles, [makeFile({ id: 'x', folder_id: 'f1' }), makeFile({ id: 'y' })])
      const { result } = renderHook(() => useMoveFile(), { wrapper })
      await act(() => result.current.mutateAsync({ fileId: 'x', previousFolderId: 'f1', folderId: 'f2' }))
      expect(queryClient.getQueryData<Folder[]>(queryKeys.folders)!.map((f) => f.file_count)).toEqual([0, 1, 5])
      expect(queryClient.getQueryData<PdfFile[]>(queryKeys.allFiles)!.map((f) => f.folder_id)).toEqual(['f2', null])
      expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.folders })
      expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: queryKeys.fileLists })
    })

    it('never counts below zero, and leaves counts alone when the folder did not change', async () => {
      vi.spyOn(folderApi, 'moveFile')
        .mockResolvedValueOnce(makeFile({ id: 'x', folder_id: null }))
        .mockResolvedValueOnce(makeFile({ id: 'x', folder_id: 'f1' }))
      const { queryClient, wrapper } = withFolders(folder('f1', 'A', 0))
      const { result } = renderHook(() => useMoveFile(), { wrapper })
      await act(() => result.current.mutateAsync({ fileId: 'x', previousFolderId: 'f1', folderId: null }))
      expect(queryClient.getQueryData<Folder[]>(queryKeys.folders)![0].file_count).toBe(0)
      await act(() => result.current.mutateAsync({ fileId: 'x', previousFolderId: 'f1', folderId: 'f1' }))
      expect(queryClient.getQueryData<Folder[]>(queryKeys.folders)![0].file_count).toBe(0)
    })

    it('fetches again when something was deleted elsewhere, and only then', async () => {
      const { ApiError } = await import('@/shared/utils/api/ApiError')
      const { queryClient, wrapper } = withFolders(folder('f1', 'A'))
      const move = vi.spyOn(folderApi, 'moveFile').mockRejectedValue(new ApiError(404, null, null))
      const { result } = renderHook(() => useMoveFile(), { wrapper })
      await act(() =>
        result.current.mutateAsync({ fileId: 'x', previousFolderId: null, folderId: 'f1' }).catch(() => undefined),
      )
      expect(queryClient.invalidateQueries).toHaveBeenCalledTimes(2)
      move.mockRejectedValue(new ApiError(500, null, null))
      await act(() =>
        result.current.mutateAsync({ fileId: 'x', previousFolderId: null, folderId: 'f1' }).catch(() => undefined),
      )
      expect(queryClient.invalidateQueries).toHaveBeenCalledTimes(2)
    })
  })
})
