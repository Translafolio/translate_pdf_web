import type { StorageSort } from '../../../app/searchParams'

export const STORAGE_COPY = {
  title: 'Storage',
  description: 'What each of your documents takes up, and the room you have left.',
  usage: 'Space used',
  usageOf: (used: string, max: string) => `${used} of ${max}`,
  usageLabel: 'Storage used',
  documents: 'Documents',
  documentsOf: (count: string, max: string) => `${count} of ${max}`,
  pages: 'Pages',
  originals: 'Original PDFs',
  edited: 'Edited PDFs',
  extracted: 'Extracted text',
  usageFailed: "Couldn't load your storage totals",
  search: 'Search by name',
  sort: 'Sort by',
  count: (shown: number, total: number) => {
    if (shown === total) return `${total} ${total === 1 ? 'document' : 'documents'}`
    return `${shown} of ${total} documents`
  },
  caption: 'Your documents and their sizes',
  columns: {
    select: 'Select',
    name: 'Name',
    size: 'Size',
    pages: 'Pages',
    uploaded: 'Uploaded',
    status: 'Status',
    actions: 'Actions',
  },
  share: (percent: string) => `${percent} of your documents`,
  delete: (name: string) => `Delete ${name}`,
  loadFailed: "Couldn't load your documents",
  retry: 'Try again',
  emptyTitle: 'Nothing stored yet',
  emptyText: 'PDFs you translate are kept here, with their sizes.',
  noMatchesTitle: 'No documents match',
  noMatchesText: 'Try another name.',
  clearSearch: 'Clear search',
} as const

export const SORT_OPTIONS: { value: StorageSort; label: string }[] = [
  { value: 'largest', label: 'Largest first' },
  { value: 'smallest', label: 'Smallest first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name, A to Z' },
  { value: 'pages', label: 'Most pages' },
]

export const DEFAULT_SORT: StorageSort = 'largest'
