/** Sample content for the dev-only UI kit (/_kit). Not product data. */

export type Swatch = { token: string; hex: string; note?: string }
export type SwatchGroup = { id: string; title: string; swatches: Swatch[] }

export const SWATCH_GROUPS: SwatchGroup[] = [
  {
    id: 'brand',
    title: 'Brand periwinkle',
    swatches: [
      { token: '--brand-50', hex: '#F3F5FE' },
      { token: '--brand-100', hex: '#E7ECFD' },
      { token: '--brand-200', hex: '#CBD5FA' },
      { token: '--brand-300', hex: '#ADBFF6', note: 'Backdrop' },
      { token: '--brand-400', hex: '#9CB4F6', note: 'Charts' },
      { token: '--brand-500', hex: '#7389ED', note: 'Brand' },
      { token: '--brand-600', hex: '#5468D8', note: 'Primary button' },
      { token: '--brand-700', hex: '#4A5DCB', note: 'Links' },
      { token: '--brand-800', hex: '#3F51B5' },
    ],
  },
  {
    id: 'warm',
    title: 'Warm accent',
    swatches: [
      { token: '--peach-400', hex: '#F0A866' },
      { token: '--peach-300', hex: '#E4A872' },
      { token: '--coral-400', hex: '#DE8A96' },
      { token: '--pink-400', hex: '#D87EAE' },
      { token: '--highlight', hex: '#F6DCC6', note: 'Text highlight' },
    ],
  },
  {
    id: 'neutral',
    title: 'Ink and surfaces',
    swatches: [
      { token: '--ink-900', hex: '#282C2C', note: 'Headings' },
      { token: '--ink-600', hex: '#585C5C', note: 'Body' },
      { token: '--ink-500', hex: '#666973', note: 'Muted' },
      { token: '--ink-300', hex: '#C9CBD2' },
      { token: '--line', hex: '#E9EBF0' },
      { token: '--color-surface-canvas', hex: '#F1F2F6', note: 'Canvas' },
      { token: '--color-surface-panel', hex: '#F6F8FA', note: 'Panel' },
      { token: '--color-surface-inverse', hex: '#3C3C40', note: 'Inverse' },
    ],
  },
]

export const GRADIENTS = [
  { token: '--gradient-ai-soft', note: 'Decoration only' },
  { token: '--gradient-ai', note: 'Behind a centered glyph' },
  { token: '--gradient-ai-strong', note: 'Behind white text' },
]

export const TYPE_SAMPLES = [
  { token: '--text-2xl', label: 'Good morning, Alex!' },
  { token: '--text-xl', label: 'All documents' },
  { token: '--text-lg', label: 'Translate a document' },
  { token: '--text-md', label: 'Recent documents' },
  { token: '--text-base', label: 'Translate PDFs while keeping their layout.' },
  { token: '--text-sm', label: 'Uploaded 12 minutes ago · 40 pages' },
  { token: '--text-xs', label: 'LAST EDITED' },
]

export const FOLDERS = [
  { id: 'product', name: 'Product', count: 4 },
  { id: 'marketing', name: 'Marketing', count: 6 },
  { id: 'operations', name: 'Operations', count: 9 },
  { id: 'new', name: 'New folder', count: 0 },
]

export const LANGUAGE_OPTIONS = [
  { value: 'eng', label: 'English' },
  { value: 'jpn', label: 'Japanese' },
  { value: 'kor', label: 'Korean' },
  { value: 'spa', label: 'Spanish' },
]

export const OCR_QUALITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium_low', label: 'Med-low' },
  { value: 'medium', label: 'Medium' },
  { value: 'medium_high', label: 'Med-high' },
  { value: 'high', label: 'High' },
] as const

export type OcrQuality = (typeof OCR_QUALITY_OPTIONS)[number]['value']

export const VIEW_MODE_OPTIONS = [
  { value: 'original', label: 'Original' },
  { value: 'translated', label: 'Translated' },
  { value: 'split', label: 'Split' },
] as const

export type ViewMode = (typeof VIEW_MODE_OPTIONS)[number]['value']

export const RUN_STEPS = [
  { id: 'ocr', label: 'OCR', status: 'completed', completed: 40, cached: 12, total: 40 },
  { id: 'translation', label: 'Translate', status: 'running', completed: 18, cached: 12, total: 40 },
  { id: 'rendering', label: 'Render', status: 'pending', completed: 0, cached: 0, total: null },
] as const

export const STORAGE_SEGMENTS = [
  { id: 'originals', label: 'Originals', value: 2.8, display: '2.8 GB', color: 'var(--brand-500)' },
  { id: 'translations', label: 'Translations', value: 0.6, display: '614 MB', color: 'var(--peach-300)' },
  { id: 'exports', label: 'Exports', value: 0.9, display: '0.9 GB', color: 'var(--success-dot)' },
]

export const PAGES_PER_DAY = [
  { id: 'mon', label: 'Mon', value: 72, display: '72 pages' },
  { id: 'tue', label: 'Tue', value: 54, display: '54 pages' },
  { id: 'wed', label: 'Wed', value: 31, display: '31 pages' },
  { id: 'thu', label: 'Thu', value: 96, display: '96 pages' },
  { id: 'fri', label: 'Fri', value: 4, display: '4 pages' },
]

export const COMPLETED_RUNS = [
  { id: 'w1', label: 'Nov 24', value: 18, display: '18' },
  { id: 'w2', label: 'Dec 1', value: 26, display: '26' },
  { id: 'w3', label: 'Dec 8', value: 22, display: '22' },
  { id: 'w4', label: 'Dec 15', value: 30, display: '30' },
  { id: 'w5', label: 'Dec 22', value: 24, display: '24' },
  { id: 'w6', label: 'Dec 29', value: 38, display: '38' },
]

export type SampleDocument = {
  id: string
  name: string
  pages: number
  size: string
  uploaded: string
  status: 'original' | 'queued' | 'translating' | 'translated' | 'failed'
}

export const DOCUMENTS: SampleDocument[] = [
  { id: 'd1', name: 'Product Launch Plan.pdf', pages: 24, size: '3.1 MB', uploaded: '12m ago', status: 'translating' },
  { id: 'd2', name: 'Website Copy Draft.pdf', pages: 8, size: '840 KB', uploaded: '25h ago', status: 'original' },
  { id: 'd3', name: 'One Piece 1044.pdf', pages: 19, size: '12.4 MB', uploaded: '1h ago', status: 'translated' },
  { id: 'd4', name: 'Q2 Marketing Strategy.pdf', pages: 36, size: '5.6 MB', uploaded: '5h ago', status: 'queued' },
  { id: 'd5', name: 'Research Paper (scan).pdf', pages: 14, size: '22.0 MB', uploaded: '6h ago', status: 'failed' },
]
