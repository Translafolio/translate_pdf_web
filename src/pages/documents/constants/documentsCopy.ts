import type { DocumentStatusFilter } from '../../../app/searchParams'

export type StatusOption = DocumentStatusFilter | 'all'

export const DOCUMENTS_COPY = {
  title: 'Documents',
  description: 'Every PDF you uploaded, and its translations.',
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
  folderTitle: 'Folder',
  folderText: 'Move documents here from their ⋯ menu.',
  emptyFolders: {
    folder: { title: 'This folder is empty', description: 'Move documents here from their ⋯ menu.' },
    unsorted: { title: 'Nothing is unsorted', description: 'Documents that are in no folder show up here.' },
    'missing-folder': { title: 'Folder not found', description: 'It may have been deleted, or the link is wrong.' },
  },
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
