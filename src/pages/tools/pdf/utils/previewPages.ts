import type { PdfToolId, PdfToolSettings } from '../models/pdfTool'
import { parseOrder, parsePages, parseRanges } from './pageText'

export type PreviewPage = { page: number; rotation: number; group: number }
/** Uses the same parsers as export, preserving the distinction between ZIP ranges and one extracted PDF. */
export const previewPages = (
  tool: PdfToolId,
  settings: PdfToolSettings,
  count: number,
): PreviewPage[] | { error: string } => {
  const all = Array.from({ length: count }, (_, index) => index + 1)
  if (tool === 'split') {
    const parsed = parseRanges(settings.text, count)
    if ('error' in parsed) return parsed
    return parsed.ranges.flatMap(({ first, last }, group) =>
      Array.from({ length: last - first + 1 }, (_, index) => ({ page: first + index, rotation: 0, group: group + 1 })),
    )
  }
  if (tool === 'extract' || tool === 'reorder') {
    const parsed = tool === 'extract' ? parsePages(settings.text, count) : parseOrder(settings.text, count)
    if ('error' in parsed) return parsed
    return parsed.pages.map((page) => ({ page, rotation: 0, group: 1 }))
  }
  let turned = all
  if (tool === 'rotate' && settings.turn === 'some') {
    const parsed = parsePages(settings.text, count)
    if ('error' in parsed) return parsed
    turned = parsed.pages
  }
  const turnedPages = new Set(turned)
  return all.map((page) => ({
    page,
    rotation: tool === 'rotate' && turnedPages.has(page) ? Number(settings.angle) : 0,
    group: 1,
  }))
}
