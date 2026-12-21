import type { CompressionLevel, PdfToolId, PdfToolOption, RotationAngle } from '../models/pdfTool'

export const PDF_TOOLS_COPY = {
  title: 'PDF tools',
  description: 'Merge, split, compress and transform.',
  previewNote: 'Preview: each tool shows its steps and returns a sample result until the server supports it.',
  dropTitle: 'Drop a PDF here',
  dropTitleMany: 'Drop PDFs here',
  dropText: 'Files stay in this browser.',
  files: 'Files',
  removeFile: (name: string) => `Remove ${name}`,
  cancel: 'Cancel',
  close: 'Close',
  runAgain: 'Use another file',
  running: 'Working…',
  done: (tool: string) =>
    `Preview complete: “${tool}” ran on sample data. Downloading the result arrives with server support.`,
  pagesFormat: 'Use page numbers and ranges, e.g. 1-3, 5.',
  orderFormat: 'List every page once in the new order, e.g. 3, 1, 2.',
  textRequired: 'Fill in this field.',
} as const

export type PdfToolDefinition = {
  id: PdfToolId
  title: string
  text: string
  action: string
  option: PdfToolOption
  optionLabel: string
  optionHint: string
  multiple: boolean
}

export const PDF_TOOLS: readonly PdfToolDefinition[] = [
  {
    id: 'merge',
    title: 'Merge',
    text: 'Combine several PDFs into one, in the order you add them.',
    action: 'Merge PDFs',
    option: 'none',
    optionLabel: '',
    optionHint: '',
    multiple: true,
  },
  {
    id: 'split',
    title: 'Split',
    text: 'Cut one PDF into several files by page ranges.',
    action: 'Split PDF',
    option: 'ranges',
    optionLabel: 'Ranges',
    optionHint: 'One file per range, e.g. 1-4, 5-9, 10.',
    multiple: false,
  },
  {
    id: 'compress',
    title: 'Compress',
    text: 'Make a PDF smaller to share or upload.',
    action: 'Compress PDF',
    option: 'level',
    optionLabel: 'Compression',
    optionHint: 'Stronger compression lowers image quality.',
    multiple: false,
  },
  {
    id: 'rotate',
    title: 'Rotate',
    text: 'Turn some or all pages.',
    action: 'Rotate pages',
    option: 'angle',
    optionLabel: 'Angle',
    optionHint: '',
    multiple: false,
  },
  {
    id: 'reorder',
    title: 'Reorder',
    text: 'Put the pages in a new order.',
    action: 'Reorder pages',
    option: 'order',
    optionLabel: 'New order',
    optionHint: 'Every page once, e.g. 3, 1, 2.',
    multiple: false,
  },
  {
    id: 'extract',
    title: 'Extract pages',
    text: 'Copy chosen pages into a new PDF.',
    action: 'Extract pages',
    option: 'pages',
    optionLabel: 'Pages',
    optionHint: 'e.g. 1-3, 7.',
    multiple: false,
  },
]

export const COMPRESSION_LEVELS: { value: CompressionLevel; label: string }[] = [
  { value: 'low', label: 'Light' },
  { value: 'medium', label: 'Balanced' },
  { value: 'high', label: 'Strong' },
]

export const ROTATION_ANGLES: { value: RotationAngle; label: string }[] = [
  { value: '90', label: '90° right' },
  { value: '180', label: '180°' },
  { value: '270', label: '90° left' },
]
