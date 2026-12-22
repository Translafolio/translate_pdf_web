import type { ExtractedPage } from '../../../../shared/models/api'
import { EXTRACTION_COPY } from '../constants/ocrCopy'

const PDF_EXTENSION = /\.pdf$/i

const withHeading = ({ page, text }: ExtractedPage) =>
  `${EXTRACTION_COPY.page(page)}\n\n${text === '' ? EXTRACTION_COPY.emptyPage : text}`

/** The pages as one text, each under its number. A single page is only its text. */
export const toPlainText = (pages: ExtractedPage[]) => {
  const [first] = pages
  if (first && pages.length === 1) return first.text
  return pages.map(withHeading).join('\n\n\n')
}

/** "report.pdf" → "report.txt". */
export const textFileName = (name: string) => `${name.replace(PDF_EXTENSION, '')}.txt`
