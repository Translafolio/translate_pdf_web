import type { DocumentStatusFilter } from '../../../app/searchParams'
import { useFilePages } from '../../../shared/hooks/useFiles'
import { useFilesById } from '../../../shared/hooks/useFilesById'
import { useFolders } from '../../../shared/hooks/useFolders'
import type { FileRunState, PdfFile } from '../../../shared/models/api'
import { UNSORTED_FOLDER } from '../../../shared/models/folders'

/** The statuses of a file's latest run that each status filter shows. */
const STATUS_STATES: Record<DocumentStatusFilter, FileRunState[]> = {
  translated: ['completed'],
  running: ['queued', 'running'],
  failed: ['failed'],
}

export type DocumentFilters = { q?: string; status?: DocumentStatusFilter; folder?: string }

export type DocumentsSource = {
  isPending: boolean
  error: Error | null
  /** The matching files loaded so far, newest first. */
  files: PdfFile[]
  hasMore: boolean
  isFetchingMore: boolean
  loadMore: () => void
  refetch: () => void
}

const matches = (file: PdfFile, { q, status }: DocumentFilters) => {
  if (q && !file.name.toLocaleLowerCase().includes(q.toLocaleLowerCase())) return false
  if (!status) return true
  return STATUS_STATES[status].includes(file.latest_run?.status ?? 'none')
}

const byNewest = (a: PdfFile, b: PdfFile) => b.created_at.localeCompare(a.created_at)

/**
 * The documents that match `?q`, `?status` and `?folder`. The API filters by
 * name and status a page at a time; folders are local, so a folder's files are
 * read by id, and "unsorted" leaves out the files that are in a folder.
 */
export const useDocumentsSource = (filters: DocumentFilters): DocumentsSource => {
  const { q, status, folder } = filters
  const folders = useFolders()
  const inFolder = folder && folder !== UNSORTED_FOLDER ? folder : null
  const pages = useFilePages({ q, status: status ? STATUS_STATES[status] : undefined })
  const folderFiles = useFilesById(inFolder ? folders.filesIn(inFolder) : [])

  if (inFolder) {
    return {
      isPending: folderFiles.isPending,
      error: folderFiles.error,
      files: folderFiles.files.filter((file) => matches(file, filters)).toSorted(byNewest),
      hasMore: false,
      isFetchingMore: false,
      loadMore: () => undefined,
      refetch: folderFiles.refetch,
    }
  }
  const loaded = pages.data?.pages.flatMap((page) => page.items) ?? []
  return {
    isPending: pages.isPending,
    error: pages.error,
    files: folder === UNSORTED_FOLDER ? loaded.filter((file) => !folders.isAssigned(file.id)) : loaded,
    hasMore: pages.hasNextPage,
    isFetchingMore: pages.isFetchingNextPage,
    loadMore: () => void pages.fetchNextPage(),
    refetch: () => void pages.refetch(),
  }
}
