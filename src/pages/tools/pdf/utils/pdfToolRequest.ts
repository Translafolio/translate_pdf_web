import type { ToolInput } from '../../../../shared/models/api'
import type { UploadOptions } from '../../../../shared/utils/api/sendWithProgress'
import { sendToolRequest } from '../../../../shared/utils/tools/sendToolRequest'
import { PAGE_TEXT_ERRORS } from '../constants/pdfToolsCopy'
import type { PdfSource, PdfToolId, PdfToolSettings } from '../models/pdfTool'
import { parseOrder, parsePages, parseRanges } from './pageText'

/** A request that is ready to be sent, or what is wrong with the page text. */
export type PdfToolRequest = { send: (upload: UploadOptions) => Promise<Blob> } | { error: string }

const DEGREES_PER_TURN = 90

const toInput = (source: PdfSource): ToolInput => ({ file_id: source.kind === 'stored' ? source.file.id : null })

/** Null for all pages. */
const pagesToTurn = ({ turn, text }: PdfToolSettings, pageCount: number | null) =>
  turn === 'all' ? { pages: null } : parsePages(text, pageCount)

/** Checks the settings and turns them into the tool's request. `sources` can't be empty. */
export const pdfToolRequest = (
  tool: PdfToolId,
  sources: readonly PdfSource[],
  settings: PdfToolSettings,
): PdfToolRequest => {
  const inputs = sources.map(toInput)
  const files = sources.flatMap((source) => (source.kind === 'upload' ? [source.file] : []))
  const [first] = sources
  const input = inputs[0] ?? { file_id: null }
  const pageCount = typeof first?.pageCount === 'number' ? first.pageCount : null

  switch (tool) {
    case 'merge':
      return { send: (upload) => sendToolRequest('/tools/merge', { inputs }, files, upload) }
    case 'compress':
      return { send: (upload) => sendToolRequest('/tools/compress', { input, level: settings.level }, files, upload) }
    case 'split': {
      const parsed = parseRanges(settings.text, pageCount)
      if ('error' in parsed) return parsed
      return { send: (upload) => sendToolRequest('/tools/split', { input, ranges: parsed.ranges }, files, upload) }
    }
    case 'rotate': {
      const parsed = pagesToTurn(settings, pageCount)
      if ('error' in parsed) return parsed
      const options = { input, quarter_turns: Number(settings.angle) / DEGREES_PER_TURN, pages: parsed.pages }
      return { send: (upload) => sendToolRequest('/tools/rotate', options, files, upload) }
    }
    case 'reorder':
    case 'extract': {
      // Without the count, pages missing from the new order would be lost unnoticed.
      if (tool === 'reorder' && first?.pageCount === null) return { error: PAGE_TEXT_ERRORS.uncountable }
      const parse = tool === 'reorder' ? parseOrder : parsePages
      const parsed = parse(settings.text, pageCount)
      if ('error' in parsed) return parsed
      return { send: (upload) => sendToolRequest('/tools/arrange', { input, pages: parsed.pages }, files, upload) }
    }
  }
}
