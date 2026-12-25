import { describe, expect, it } from 'vitest'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { textFileName, toPlainText } from '@/pages/tools/ocr/utils/plainText'

describe('toPlainText', () => {
  it('is only the text for a single page', () => {
    expect(toPlainText([{ page: 4, text: 'only' }])).toBe('only')
  })

  it('puts several pages one after the other, each under its number', () => {
    expect(toPlainText([{ page: 1, text: 'a' }, { page: 2, text: 'b' }])).toBe('Page 1\n\na\n\n\nPage 2\n\nb')
  })

  it('says when a page has no text', () => {
    expect(toPlainText([{ page: 1, text: 'a' }, { page: 2, text: '' }])).toBe(`Page 1\n\na\n\n\nPage 2\n\n${EXTRACTION_COPY.emptyPage}`)
  })

  it('is nothing without pages', () => {
    expect(toPlainText([])).toBe('')
  })
})

describe('textFileName', () => {
  it('replaces the PDF extension, in any case', () => {
    expect(textFileName('report.pdf')).toBe('report.txt')
    expect(textFileName('report.PDF')).toBe('report.txt')
  })

  it('adds the extension to a name without one', () => {
    expect(textFileName('scan')).toBe('scan.txt')
  })
})
