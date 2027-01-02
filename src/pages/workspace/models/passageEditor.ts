import type { BoundingBox, TextBlock } from '../../../shared/models/api'

export type PageSize = { width: number; height: number }
export type PassageValues = {
  translated_text: string
  bbox: BoundingBox
  background_enabled: boolean | null
  background_color: string | null
  background_opacity: number | null
  text_opacity: number | null
  font_size?: number | null
  show_original?: boolean
}

export type PassageDraft = {
  block: TextBlock | null
  values: PassageValues
  remove?: boolean
  reset?: boolean
}

/** A published box that needs to be covered until the saved change is rendered. */
export type PassagePreviews = Record<string, BoundingBox | null>
export type PagePreviews = Record<number, PassagePreviews>
