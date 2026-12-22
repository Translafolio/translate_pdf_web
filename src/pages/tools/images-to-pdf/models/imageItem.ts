import type { ImagesToPdfOptions } from '../../../../shared/models/api'

export type ImageItem = {
  id: string
  file: File
  /** Clockwise. It keeps growing past a full turn, so the picture never spins back. */
  quarterTurns: number
}

export type PageSize = ImagesToPdfOptions['page_size']
export type PageOrientation = ImagesToPdfOptions['orientation']
export type PageMargin = ImagesToPdfOptions['margin']

export type PageSetup = {
  size: PageSize
  orientation: PageOrientation
  margin: PageMargin
  /** The PDF's name as typed; empty for one after the first picture. */
  name: string
}
