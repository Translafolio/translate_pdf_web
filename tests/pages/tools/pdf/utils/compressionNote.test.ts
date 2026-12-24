import { describe, expect, it } from 'vitest'
import { PDF_TOOLS_COPY } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import { compressionNote } from '@/pages/tools/pdf/utils/compressionNote'

describe('compressionNote', () => {
  it('says how much smaller the PDF got', () => {
    expect(compressionNote(1000, 500)).toBe('50% smaller: 1000 B became 500 B.')
  })

  it('rounds to the nearest percent', () => {
    expect(compressionNote(1000, 666)).toMatch(/^33% smaller/)
  })

  it('says less than 1% when it is under that', () => {
    expect(compressionNote(100_000, 99_999)).toMatch(/^Less than 1% smaller/)
  })

  it('says when it did not get smaller, or got bigger', () => {
    expect(compressionNote(1000, 1000)).toBe(PDF_TOOLS_COPY.notSmaller)
    expect(compressionNote(1000, 2000)).toBe(PDF_TOOLS_COPY.notSmaller)
  })
})
