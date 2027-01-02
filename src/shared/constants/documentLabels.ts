import { formatCount } from '../utils/format'

/** Copy for document lists, cards and their actions. */
export const DOCUMENT_LABELS = {
  openModelSettings: 'Open model settings',
  tableCaption: 'Documents',
  selection: 'Select',
  selectFile: (name: string) => `Select ${name}`,
  selected: (count: number) => `${count} selected`,
  translateSelected: 'Translate selected',
  moveSelected: 'Move selected',
  clearSelection: 'Clear selection',
  name: 'Name',
  pages: 'Pages',
  pageCount: (count: number) => `${formatCount(count)} ${count === 1 ? 'page' : 'pages'}`,
  size: 'Size',
  uploaded: 'Uploaded',
  lastRun: 'Last run',
  translatedPages: 'Translated pages',
  pagesOf: (translated: number, total: number) => `${formatCount(translated)} of ${formatCount(total)}`,
  actions: 'Actions',
  never: '—',
  actionsFor: (name: string) => `Actions for ${name}`,
  open: 'Open',
  translate: 'Translate',
  extractText: 'Extract text',
  downloadOriginal: 'Download original',
  downloadTranslation: 'Download translation',
  delete: 'Delete',
  downloadFailed: "Couldn't download the PDF",
  dropTitle: 'Drop to translate',
  dropText: 'Release the PDF to choose its languages.',
} as const

export const DELETE_LABELS = {
  title: 'Delete this document?',
  description: (name: string) =>
    `“${name}”, its translations and its extracted text will be removed from your account. This can't be undone.`,
  confirm: 'Delete document',
  cancel: 'Keep it',
  failed: "Couldn't delete the document",
} as const
