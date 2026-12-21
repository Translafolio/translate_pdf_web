import type { DocumentStatusFilter } from '../../../app/searchParams'

export type StatusOption = DocumentStatusFilter | 'all'

export const DOCUMENTS_COPY = {
  title: 'Documents',
  description: 'Every PDF you uploaded, and its translations.',
  newTranslation: 'New translation',
  statusFilter: 'Show',
  all: 'All',
  translated: 'Translated',
  running: 'In progress',
  failed: 'Failed',
  resultsFor: (query: string) => `Results for “${query}”`,
  clearSearch: 'Clear search',
  clearFilters: 'Clear filters',
  loadMore: 'Load more',
  loadFailed: "Couldn't load your documents",
  retry: 'Try again',
  emptyTitle: 'Drop a PDF here to translate it',
  emptyText: 'Your documents and their translations will live here.',
  emptyDropTitle: 'Drop a PDF to translate',
  unsortedTitle: 'Unsorted',
  unsortedText: 'Documents in no folder.',
  folderText: 'A folder saved in this browser. Move documents here from their ⋯ menu.',
  missingFolderTitle: 'Folder not found',
  missingFolderText: 'It may have been deleted, or it was made in another browser.',
  emptyFolderTitle: 'This folder is empty',
  emptyFolderText: 'Move documents here from their ⋯ menu.',
  showAll: 'Show all documents',
  noMatchTitle: 'No documents match',
  noMatchText: 'Try another name or status.',
  count: (loaded: number, more: boolean) => `${loaded}${more ? '+' : ''} ${loaded === 1 && !more ? 'document' : 'documents'}`,
} as const

export const STATUS_OPTIONS: { value: StatusOption; label: string }[] = [
  { value: 'all', label: DOCUMENTS_COPY.all },
  { value: 'translated', label: DOCUMENTS_COPY.translated },
  { value: 'running', label: DOCUMENTS_COPY.running },
  { value: 'failed', label: DOCUMENTS_COPY.failed },
]
