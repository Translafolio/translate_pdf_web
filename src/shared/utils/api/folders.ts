import type { Folder, PdfFile } from '../../models/api'
import { isApiError } from './ApiError'
import { apiClient, unwrap } from './apiClient'

export const listFolders = (signal?: AbortSignal): Promise<Folder[]> => unwrap(apiClient.GET('/folders', { signal }))

export const createFolder = (name: string, signal?: AbortSignal): Promise<Folder> =>
  unwrap(apiClient.POST('/folders', { body: { name }, signal }))

export const renameFolder = (folderId: string, name: string): Promise<Folder> =>
  unwrap(apiClient.PUT('/folders/{folder_id}', { params: { path: { folder_id: folderId } }, body: { name } }))

/** Deletes a folder. One that is already gone counts as deleted. */
export const deleteFolder = async (folderId: string): Promise<void> => {
  try {
    await unwrap(apiClient.DELETE('/folders/{folder_id}', { params: { path: { folder_id: folderId } } }))
  } catch (error) {
    if (!isNotFound(error)) throw error
  }
}

/** Puts a file into a folder, or into none with null. */
export const moveFile = (fileId: string, folderId: string | null, signal?: AbortSignal): Promise<PdfFile> =>
  unwrap(
    apiClient.PUT('/files/{file_id}/folder', {
      params: { path: { file_id: fileId } },
      body: { folder_id: folderId },
      signal,
    }),
  )

export const isNotFound = (error: unknown) => isApiError(error) && error.status === 404
