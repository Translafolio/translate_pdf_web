import type { CompressOptions, PdfFile } from '../../../../shared/models/api'

export type PdfToolId = 'merge' | 'split' | 'compress' | 'rotate' | 'reorder' | 'extract'

/** The one setting each tool asks for besides its files. */
export type PdfToolOption = 'none' | 'ranges' | 'order' | 'pages' | 'level' | 'angle'

export type CompressionLevel = CompressOptions['level']
/** Clockwise. */
export type RotationAngle = '90' | '180' | '270'

export type PdfToolSettings = {
  /** Ranges, a new order or chosen pages, as typed. */
  text: string
  level: CompressionLevel
  angle: RotationAngle
  /** Which pages to turn. */
  turn: 'all' | 'some'
}

export type SourceKind = 'upload' | 'stored'

/** `counting` while the PDF is opened to count its pages; null when that failed. */
export type PageCount = number | 'counting' | null

/** A PDF to work on: one from this device, which is sent, or a document of the account. */
export type PdfSource =
  | { id: string; kind: 'upload'; file: File; pageCount: PageCount }
  | { id: string; kind: 'stored'; file: PdfFile; pageCount: number }
