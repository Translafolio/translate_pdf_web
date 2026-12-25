import { describe, expect, it } from 'vitest'
import { TRANSLATE_ERRORS, TRANSLATE_LABELS } from '@/shared/constants/translateLabels'

describe('TRANSLATE_LABELS', () => {
  it('says how many pages a document has', () => {
    expect(TRANSLATE_LABELS.pageCountHint(1)).toBe('The document has 1 page.')
    expect(TRANSLATE_LABELS.pageCountHint(2)).toBe('The document has 2 pages.')
  })

  it('summarizes the pages chosen', () => {
    expect(TRANSLATE_LABELS.pageSummary(1)).toBe('1 page')
    expect(TRANSLATE_LABELS.pageSummary(5)).toBe('5 pages')
  })
})

describe('TRANSLATE_ERRORS', () => {
  it('names the last page of the document', () => {
    expect(TRANSLATE_ERRORS.pageTooHigh(5)).toBe('The last page is 5.')
  })

  it('names the page a range has to reach', () => {
    expect(TRANSLATE_ERRORS.pageToBeforeFrom(4)).toBe('End at page 4 or after it.')
  })
})
