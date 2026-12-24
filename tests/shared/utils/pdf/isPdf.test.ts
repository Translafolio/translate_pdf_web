import { describe, expect, it } from 'vitest'
import { isPdf, PDF_TYPE } from '@/shared/utils/pdf/isPdf'

describe('isPdf', () => {
  it('accepts the PDF media type, whatever the name', () => {
    expect(isPdf(new File([''], 'scan', { type: PDF_TYPE }))).toBe(true)
  })

  it('accepts a .pdf name, in any case, without a media type', () => {
    expect(isPdf(new File([''], 'book.PDF'))).toBe(true)
  })

  it('refuses anything else', () => {
    expect(isPdf(new File([''], 'notes.txt', { type: 'text/plain' }))).toBe(false)
    expect(isPdf(new File([''], 'book.pdf.exe'))).toBe(false)
  })
})
