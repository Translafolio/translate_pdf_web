import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import type { Folder } from '../models/api'
import { updateCachedFiles } from '../utils/api/fileCache'
import { createFolder, deleteFolder, isNotFound, moveFile, renameFolder } from '../utils/api/folders'
import { queryKeys } from '../utils/api/queryKeys'

const byName = (a: Folder, b: Folder) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

const updateFolders = (queryClient: QueryClient, change: (folders: Folder[]) => Folder[]) =>
  queryClient.setQueryData<Folder[]>(queryKeys.folders, (folders) => folders && change(folders))

const refreshFolders = (queryClient: QueryClient) => void queryClient.invalidateQueries({ queryKey: queryKeys.folders })

/** Fetches the folders and the file lists again, after files changed folder. */
const refreshLibrary = (queryClient: QueryClient) => {
  refreshFolders(queryClient)
  void queryClient.invalidateQueries({ queryKey: queryKeys.fileLists })
}

type SaveFolder = { id: string | null; name: string }

/** Creates a folder, or renames one when `id` is set. Names are unique (`folder_name_taken`). */
export const useSaveFolder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: SaveFolder) => (id ? renameFolder(id, name) : createFolder(name)),
    onSuccess: (saved) => {
      updateFolders(queryClient, (folders) =>
        [...folders.filter((folder) => folder.id !== saved.id), saved].toSorted(byName),
      )
      refreshFolders(queryClient)
    },
    onError: (error) => {
      if (isNotFound(error)) refreshFolders(queryClient)
    },
  })
}

/** Deletes a folder. Its documents stay, unsorted. */
export const useDeleteFolder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (folder: Folder) => deleteFolder(folder.id),
    onSuccess: (_, deleted) => {
      updateFolders(queryClient, (folders) => folders.filter((folder) => folder.id !== deleted.id))
      updateCachedFiles(queryClient, (file) => (file.folder_id === deleted.id ? { ...file, folder_id: null } : file))
      refreshLibrary(queryClient)
    },
  })
}

export type MoveFile = { fileId: string; previousFolderId: string | null; folderId: string | null }

/** Moves a document to a folder, or out of its folder with null. */
export const useMoveFile = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ fileId, folderId }: MoveFile) => moveFile(fileId, folderId),
    onSuccess: (moved, { previousFolderId }) => {
      updateCachedFiles(queryClient, (cached) => (cached.id === moved.id ? moved : cached))
      if (previousFolderId !== moved.folder_id) {
        updateFolders(queryClient, (folders) =>
          folders.map((folder) => {
            if (folder.id === previousFolderId) return { ...folder, file_count: Math.max(folder.file_count - 1, 0) }
            if (folder.id === moved.folder_id) return { ...folder, file_count: folder.file_count + 1 }
            return folder
          }),
        )
      }
      refreshLibrary(queryClient)
    },
    onError: (error) => {
      // The folder or the document was deleted somewhere else.
      if (isNotFound(error)) refreshLibrary(queryClient)
    },
  })
}
