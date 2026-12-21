export type ImageItem = {
  id: string
  file: File
  /** Clockwise quarter turns: 0, 90, 180 or 270. */
  rotation: number
}

export type PageMargin = 'none' | 'small' | 'large'
export type PageOrientation = 'portrait' | 'landscape'
export type PageSize = 'a4' | 'letter' | 'legal'
