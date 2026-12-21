export type PdfToolId = 'merge' | 'split' | 'compress' | 'rotate' | 'reorder' | 'extract'

/** The one setting each tool asks for besides its files. */
export type PdfToolOption = 'none' | 'ranges' | 'order' | 'pages' | 'level' | 'angle'

export type CompressionLevel = 'low' | 'medium' | 'high'
export type RotationAngle = '90' | '180' | '270'

export type PdfToolSettings = {
  text: string
  level: CompressionLevel
  angle: RotationAngle
}
