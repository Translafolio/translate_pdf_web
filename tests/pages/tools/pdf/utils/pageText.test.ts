import { describe, expect, it } from 'vitest'
import { PAGE_TEXT_ERRORS } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import { parseOrder, parsePages, parseRanges } from '@/pages/tools/pdf/utils/pageText'

describe('parseRanges', () => {
  it('reads a page, and a range with a hyphen or a dash, with spaces around', () => {
    expect(parseRanges('1-4, 5–9 , 10', 20)).toEqual({ ranges: [{ first: 1, last: 4 }, { first: 5, last: 9 }, { first: 10, last: 10 }] })
  })

  it('wants at least one', () => {
    expect(parseRanges('', 20)).toEqual({ error: PAGE_TEXT_ERRORS.required })
    expect(parseRanges(' , ', 20)).toEqual({ error: PAGE_TEXT_ERRORS.required })
  })

  it('refuses what is not a page or a range', () => {
    expect(parseRanges('a', 20)).toEqual({ error: PAGE_TEXT_ERRORS.format })
    expect(parseRanges('1-', 20)).toEqual({ error: PAGE_TEXT_ERRORS.format })
  })

  it('refuses page 0', () => {
    expect(parseRanges('0', 20)).toEqual({ error: PAGE_TEXT_ERRORS.tooLow })
    expect(parseRanges('0-3', 20)).toEqual({ error: PAGE_TEXT_ERRORS.tooLow })
  })

  it('refuses a range that goes backwards', () => {
    expect(parseRanges('5-2', 20)).toEqual({ error: PAGE_TEXT_ERRORS.backwards(5, 2) })
  })

  it('refuses a page past the end of the document, when it is known', () => {
    expect(parseRanges('1-30', 20)).toEqual({ error: PAGE_TEXT_ERRORS.tooHigh(20) })
    expect(parseRanges('20', 20)).toEqual({ ranges: [{ first: 20, last: 20 }] })
  })

  it('takes any page up to the limit when the document is not known', () => {
    expect(parseRanges('1-30', null)).toEqual({ ranges: [{ first: 1, last: 30 }] })
    expect(parseRanges('1-1500', null)).toEqual({ ranges: [{ first: 1, last: 1500 }] })
    expect(parseRanges('1-1501', null)).toEqual({ error: PAGE_TEXT_ERRORS.overLimit(1500) })
  })

  it('takes at most 100 ranges', () => {
    const range = (count: number) => Array.from({ length: count }, (_, index) => index + 1).join(',')
    expect(parseRanges(range(100), null)).toHaveProperty('ranges')
    expect(parseRanges(range(101), null)).toEqual({ error: PAGE_TEXT_ERRORS.tooManyRanges(100, 101) })
  })

  it('reports the first problem it finds', () => {
    expect(parseRanges('1, x, 0', 20)).toEqual({ error: PAGE_TEXT_ERRORS.format })
  })
})

describe('parsePages', () => {
  it('lists the pages in the order they were written', () => {
    expect(parsePages('7, 1-3', 10)).toEqual({ pages: [7, 1, 2, 3] })
  })

  it('refuses a page that comes twice', () => {
    expect(parsePages('1, 2-3, 3', 10)).toEqual({ error: PAGE_TEXT_ERRORS.repeated(3) })
  })

  it('passes on what is wrong with the text', () => {
    expect(parsePages('x', 10)).toEqual({ error: PAGE_TEXT_ERRORS.format })
    expect(parsePages('', 10)).toEqual({ error: PAGE_TEXT_ERRORS.required })
  })
})

describe('parseOrder', () => {
  it('takes every page once, in the new order', () => {
    expect(parseOrder('3, 1-2', 3)).toEqual({ pages: [3, 1, 2] })
  })

  it('finds the pages that are missing, with the page count', () => {
    expect(parseOrder('1', 4)).toEqual({ error: PAGE_TEXT_ERRORS.missing(3, '2–4') })
  })

  it('still finds gaps without the page count', () => {
    expect(parseOrder('2, 1', null)).toEqual({ pages: [2, 1] })
    expect(parseOrder('1, 3', null)).toEqual({ error: PAGE_TEXT_ERRORS.missing(1, '2') })
  })

  it('passes on what is wrong with the text', () => {
    expect(parseOrder('', 4)).toEqual({ error: PAGE_TEXT_ERRORS.required })
    expect(parseOrder('1, 1', 4)).toEqual({ error: PAGE_TEXT_ERRORS.repeated(1) })
  })
})
