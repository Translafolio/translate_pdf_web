/** Copy that the PDF tools and images to PDF share. */
export const TOOL_RUN_COPY = {
  privacy: "Your files are sent to the server for this. It doesn't keep them.",
  progress: 'Upload progress',
  uploading: 'Uploading…',
  working: 'Working on it…',
  cancel: 'Cancel',
  failed: "Couldn’t process the files",
  pdfReady: 'Your PDF is ready',
  zipReady: 'Your ZIP file is ready',
  download: 'Download',
  save: 'Save to my documents',
  saved: 'Saved to your documents.',
  alreadySaved: 'This PDF was already in your documents.',
  saveFailed: "Couldn't save the PDF",
  open: 'Open document',
  translate: 'Translate',
  discardTitle: 'Discard the result?',
  discardText: "It isn't kept anywhere. Download it first if you still need it.",
  discardKeep: 'Keep it',
  discardConfirm: 'Discard',
  moveUp: (name: string) => `Move ${name} up`,
  moveDown: (name: string) => `Move ${name} down`,
  remove: (name: string) => `Remove ${name}`,
} as const

export const TOOL_RUN_ERRORS = {
  tooLarge: 'The files are too large for the server, counted together. Use fewer or smaller ones.',
  invalidPdf: "One of the PDFs can't be used: it is damaged, password-protected or contains scripts.",
  refused: "The server didn't accept these settings. Check them and try again.",
} as const
