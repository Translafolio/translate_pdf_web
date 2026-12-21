import { PDF_TOOLS_COPY } from '../constants/pdfToolsCopy'
import type { PdfToolOption } from '../models/pdfTool'

const PAGE_LIST = /^\s*\d+(\s*-\s*\d+)?(\s*,\s*\d+(\s*-\s*\d+)?)*\s*$/
const NUMBER_LIST = /^\s*\d+(\s*,\s*\d+)*\s*$/

/** Checks a page list ("1-3, 5") or a new order ("3, 1, 2"); null when it is fine. */
export const validateToolText = (option: PdfToolOption, text: string): string | null => {
  if (option !== 'ranges' && option !== 'pages' && option !== 'order') return null
  if (text.trim() === '') return PDF_TOOLS_COPY.textRequired
  if (option === 'order') {
    const numbers = text.split(',').map((part) => Number(part.trim()))
    const unique = new Set(numbers).size === numbers.length
    return NUMBER_LIST.test(text) && unique ? null : PDF_TOOLS_COPY.orderFormat
  }
  return PAGE_LIST.test(text) ? null : PDF_TOOLS_COPY.pagesFormat
}
