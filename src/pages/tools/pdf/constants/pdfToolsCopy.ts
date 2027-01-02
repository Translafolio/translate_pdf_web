import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import type { CompressionLevel, PdfToolId, PdfToolOption, PdfToolSettings, RotationAngle } from '../models/pdfTool'

export const PDF_TOOLS_COPY = {
  title: 'PDF tools',
  description: 'Merge, split, compress and transform.',
  dropTitleMany: 'Drop PDFs here',
  files: 'PDFs to merge, in order',
  notPdf: 'Only PDF files can be used.',
  tooManyFiles: (most: number) => `At most ${most} PDFs can be merged at once. The rest were not added.`,
  counting: 'Counting the pages…',
  close: 'Close',
  runAgain: 'Change or run again',
  smaller: (percent: string, before: string, after: string) => `${percent}% smaller: ${before} became ${after}.`,
  notSmaller: "This PDF couldn't be made smaller, so you get it as it was.",
} as const

/** What can be wrong with ranges and page lists. */
export const PAGE_TEXT_ERRORS = {
  required: 'Enter at least one page.',
  format: 'Use page numbers and ranges separated by commas, such as 1-3, 5.',
  tooLow: 'Pages start at 1.',
  tooHigh: (pageCount: number) => `The last page is ${pageCount}.`,
  overLimit: (highest: number) => `Page numbers go up to ${highest}.`,
  backwards: (first: number, last: number) => `Write ${last}-${first} instead of ${first}-${last}.`,
  tooManyRanges: (most: number, given: number) => `Use at most ${most} ranges. These are ${given}.`,
  repeated: (page: number) => `Page ${page} is there more than once.`,
  uncountable: "The pages of this PDF couldn't be counted, so it can't be reordered here.",
  missing: (count: number, pages: string) =>
    count === 1 ? `Page ${pages} is missing. List every page.` : `Pages ${pages} are missing. List every page.`,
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
  /** Follows the name of the first file in the name of the result. */
  resultEnding: string
}

export const PDF_TOOLS: readonly PdfToolDefinition[] = [
  {
    id: 'merge',
    title: 'Merge',
    text: 'Combine several PDFs into one, in the order you choose.',
    action: 'Merge PDFs',
    option: 'none',
    optionLabel: '',
    optionHint: '',
    multiple: true,
    resultEnding: '-merged.pdf',
  },
  {
    id: 'split',
    title: 'Split',
    text: 'Download one ZIP with a PDF for each comma-separated range.',
    action: 'Split PDF',
    option: 'ranges',
    optionLabel: 'Ranges',
    optionHint: '1-4 keeps four pages together. Use 1-4, 5-9, 10 for three PDFs.',
    multiple: false,
    resultEnding: '-pages.zip',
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
    resultEnding: '-compressed.pdf',
  },
  {
    id: 'rotate',
    title: 'Rotate',
    text: 'Turn some or all pages.',
    action: 'Rotate pages',
    option: 'angle',
    optionLabel: 'Angle',
    optionHint: 'For example 1-3, 7.',
    multiple: false,
    resultEnding: '-rotated.pdf',
  },
  {
    id: 'reorder',
    title: 'Reorder',
    text: 'Put the pages in a new order.',
    action: 'Reorder pages',
    option: 'order',
    optionLabel: 'New order',
    optionHint: 'Every page once, such as 3, 1-2.',
    multiple: false,
    resultEnding: '-reordered.pdf',
  },
  {
    id: 'extract',
    title: 'Extract pages',
    text: 'Copy chosen pages into a new PDF.',
    action: 'Extract pages',
    option: 'pages',
    optionLabel: 'Pages',
    optionHint: 'In the order you want them, such as 1-3, 7.',
    multiple: false,
    resultEnding: '-extract.pdf',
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

export const TURN_OPTIONS: { value: PdfToolSettings['turn']; label: string }[] = [
  { value: 'all', label: TRANSLATE_LABELS.allPages },
  { value: 'some', label: TRANSLATE_LABELS.listPages },
]
