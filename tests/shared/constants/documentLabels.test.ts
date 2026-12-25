import { describe, expect, it } from 'vitest'
import { DELETE_LABELS, DOCUMENT_LABELS } from '@/shared/constants/documentLabels'

describe('DOCUMENT_LABELS', () => {
  it('writes the pages shown out of the pages there are', () => {
    expect(DOCUMENT_LABELS.pagesOf(1200, 3400)).toBe('1,200 of 3,400')
  })

  it('names the actions of a document', () => {
    expect(DOCUMENT_LABELS.actionsFor('book.pdf')).toBe('Actions for book.pdf')
  })
})

describe('DELETE_LABELS', () => {
  it('names the document that would be deleted', () => {
    expect(DELETE_LABELS.description('book.pdf')).toContain('“book.pdf”')
  })
})
