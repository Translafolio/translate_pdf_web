/** Copy for the translation toasts (PLAN.md §5.2). */
export const JOB_LABELS = {
  region: 'Translations',
  uploading: 'Uploading',
  starting: 'Starting translation…',
  queued: 'Waiting for the server',
  updating: 'Updating the PDF with your edits',
  completed: 'Translated',
  fromCache: 'Translated from your cache',
  failed: "Couldn't translate",
  canceled: 'Canceled',
  renderFailed: "Couldn't update the PDF. The previous version is kept.",
  cancel: 'Cancel',
  retry: 'Try again',
  open: 'Open',
  download: 'Download',
  settings: 'Model settings',
  collapse: 'Collapse',
  expand: 'Expand',
  showAll: (hidden: number) => `+${hidden} more`,
  showFewer: 'Show fewer',
  pageCount: (completed: number, total: number) => `${completed} of ${total} pages`,
  downloadFailed: "Couldn't download the PDF.",
  cancelFailed: "Couldn't cancel. Try again.",
} as const

/** What screen readers hear for each stage. */
export const JOB_ANNOUNCEMENTS = {
  uploading: 'uploading',
  starting: 'starting',
  queued: 'queued',
  updating: 'updating the PDF',
  completed: 'translated',
  failed: 'failed',
  canceled: 'canceled',
  error: 'failed',
} as const
