import { formatBytes } from '../../../../shared/utils/format'
import { PDF_TOOLS_COPY } from '../constants/pdfToolsCopy'

/** How much smaller a compressed PDF is. The server returns it as it was when it can't be. */
export const compressionNote = (before: number, after: number): string => {
  if (after >= before) return PDF_TOOLS_COPY.notSmaller
  const percent = Math.round((1 - after / before) * 100)
  return PDF_TOOLS_COPY.smaller(percent < 1 ? 'Less than 1' : String(percent), formatBytes(before), formatBytes(after))
}
