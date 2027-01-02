import type { BoundingBox, TextBlock } from '../../../shared/models/api'
import type { PageSize, PassageDraft, PassageValues } from '../models/passageEditor'

export const DEFAULT_BACKGROUND_COLOR = '#ffffff'
export const MAX_PASSAGE_LENGTH = 10_000
export const MIN_PASSAGE_FONT_SIZE = 1
export const MAX_PASSAGE_FONT_SIZE = 512

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(min, value), max)

/** The editor and the API use points measured from the top left of the sheet. */
export const fitBox = (bbox: BoundingBox, size: PageSize): BoundingBox => {
  const width = clamp(bbox.width, 1, size.width)
  const height = clamp(bbox.height, 1, size.height)
  return {
    x: clamp(bbox.x, 0, size.width - width),
    y: clamp(bbox.y, 0, size.height - height),
    width,
    height,
  }
}

export const passageValues = (block: TextBlock): PassageValues => ({
  translated_text: block.translated_text,
  bbox: block.bbox,
  background_enabled: block.background_enabled ?? null,
  background_color: block.background_color ?? null,
  background_opacity: block.background_opacity ?? null,
  text_opacity: block.text_opacity ?? null,
  font_size: block.font_size ?? null,
  show_original: block.show_original ?? false,
})

export const newPassage = (size: PageSize): PassageDraft => ({
  block: null,
  values: {
    translated_text: '',
    bbox: fitBox({ x: size.width / 4, y: size.height / 3, width: size.width / 2, height: 48 }, size),
    background_enabled: true,
    background_color: null,
    background_opacity: null,
    text_opacity: null,
    font_size: null,
  },
})

export const sameBox = (a: BoundingBox, b: BoundingBox) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height

const sameValues = (a: PassageValues, b: PassageValues) =>
  a.translated_text === b.translated_text &&
  sameBox(a.bbox, b.bbox) &&
  a.background_enabled === b.background_enabled &&
  a.background_color === b.background_color &&
  a.background_opacity === b.background_opacity &&
  a.text_opacity === b.text_opacity &&
  Object.is(a.font_size ?? null, b.font_size ?? null) &&
  Boolean(a.show_original) === Boolean(b.show_original)

/** Draft snapshots for a single selection always share the same source block. */
export const samePassageDraft = (a: PassageDraft, b: PassageDraft) =>
  Boolean(a.remove) === Boolean(b.remove) && Boolean(a.reset) === Boolean(b.reset) && sameValues(a.values, b.values)

export const hasPassageChange = ({ block, values, remove, reset }: PassageDraft) =>
  !block || Boolean(remove || reset) || !sameValues(values, passageValues(block))

export const isValidPassageText = (text: string) =>
  Boolean(text.trim()) && Array.from(text).length <= MAX_PASSAGE_LENGTH

export const isValidPassage = ({ values, remove, reset }: PassageDraft) => {
  if (remove || reset) return true
  const { font_size, translated_text } = values
  return (
    (font_size == null || (font_size >= MIN_PASSAGE_FONT_SIZE && font_size <= MAX_PASSAGE_FONT_SIZE)) &&
    isValidPassageText(translated_text)
  )
}
