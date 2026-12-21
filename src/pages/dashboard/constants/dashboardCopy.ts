import type { DashboardPeriod } from '../../../app/searchParams'

export const DASHBOARD_COPY = {
  description: 'Translate PDFs while keeping their layout.',
  period: 'Period',
  newTranslation: 'New translation',
  quickActions: 'Quick actions',
  recent: 'Recent documents',
  allDocuments: 'All documents',
  viewAll: 'View all',
  activity: 'Activity feed',
  storage: 'Storage overview',
  storageDetails: 'See details',
  storageCaption: (quota: string, files: number) => `of ${quota} · ${files} ${files === 1 ? 'file' : 'files'}`,
  storageTranslated: 'Translated',
  storageInProgress: 'In progress',
  storageOriginal: 'Not translated',
  storageFull: 'Your storage is almost full. Delete documents you no longer need to make room.',
  storageFilesFull: (max: string) => `You're close to the limit of ${max} files. Delete some to upload more.`,
  storageFailed: "Couldn't load your storage",
  emptyTitle: 'Drop a PDF here to translate it',
  emptyText: 'It keeps its layout. Your recent documents will show up here.',
  emptyDrop: 'Drop a PDF to translate',
  loadFailed: "Couldn't load your documents",
  activityFailed: "Couldn't load your activity",
  retry: 'Try again',
  noActivityTitle: 'No activity this period',
  noActivityText: 'Translations you start show up here.',
  preview: 'Preview',
} as const

export const PERIOD_OPTIONS: { value: DashboardPeriod; label: string }[] = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
]

export const DEFAULT_PERIOD: DashboardPeriod = 'week'

export const QUICK_ACTIONS = {
  translate: { title: 'Translate document', description: 'Translate PDFs and scanned documents.' },
  imagesToPdf: { title: 'Images to PDF', description: 'Import, enhance and combine images.' },
  ocr: { title: 'OCR', description: 'Extract text from scanned documents.' },
  pdfTools: { title: 'PDF tools', description: 'Merge, split, compress and transform.' },
} as const
