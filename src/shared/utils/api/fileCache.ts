import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { FilePage, PdfFile } from '../../models/api'
import { queryKeys, type FileQuery } from './queryKeys'

/** Whether a file still belongs in a list, as far as its folder goes. */
const isInFolder = (file: PdfFile, { folder_id: folderId, unsorted }: FileQuery) => {
  if (folderId) return file.folder_id === folderId
  return !unsorted || file.folder_id === null
}

/**
 * Changes a file wherever it is cached, so every view shows it at once. It
 * leaves the lists of a folder that it is no longer in; the lists it joins have
 * to be fetched again.
 */
export const updateCachedFiles = (queryClient: QueryClient, change: (file: PdfFile) => PdfFile) => {
  const lists = queryClient.getQueriesData<InfiniteData<FilePage>>({ queryKey: queryKeys.fileLists })
  for (const [key, list] of lists) {
    if (!list) continue
    // See `queryKeys.filePages`.
    const query = key[2] as FileQuery
    const pages = list.pages.map((page) => ({
      ...page,
      items: page.items.map(change).filter((file) => isInFolder(file, query)),
    }))
    queryClient.setQueryData<InfiniteData<FilePage>>(key, { ...list, pages })
  }
  queryClient.setQueriesData<PdfFile[]>({ queryKey: queryKeys.allFiles }, (files) => files?.map(change))
  queryClient.setQueriesData<PdfFile>({ queryKey: queryKeys.fileDetails }, (file) => file && change(file))
}
