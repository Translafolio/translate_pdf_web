import type { DocumentsSearch, DocumentStatusFilter } from '../../../app/searchParams'
import { useFilePages } from '../../../shared/hooks/useFiles'
import type { FileRunState, PdfFile } from '../../../shared/models/api'

/** The statuses of a file's latest run that each status filter shows. */
const STATUS_STATES: Record<DocumentStatusFilter, FileRunState[]> = {
  translated: ['completed'],
  running: ['queued', 'running'],
  failed: ['failed'],
}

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

/** The documents that match `?q`, `?status` and `?folder`, a page at a time. */
export const useDocumentsSource = ({ q, status, folder }: DocumentsSearch, enabled: boolean): DocumentsSource => {
  const pages = useFilePages({ q, status: status ? STATUS_STATES[status] : undefined, folder }, undefined, enabled)
  return {
    isPending: pages.isPending,
    error: pages.error,
    files: pages.data?.pages.flatMap((page) => page.items) ?? [],
    hasMore: pages.hasNextPage,
    isFetchingMore: pages.isFetchingNextPage,
    loadMore: () => void pages.fetchNextPage(),
    refetch: () => void pages.refetch(),
  }
}
