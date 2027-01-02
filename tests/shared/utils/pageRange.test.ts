import { describe, expect, it } from 'vitest'
import { MAX_PAGE_NUMBER, pagesBetween, parsePageList, parsePageNumber, selectedPages } from '@/shared/utils/pageRange'

describe('parsePageNumber', () => {
  it('reads whole numbers, trimmed', () => {
    expect(parsePageNumber(' 7 ')).toBe(7)
    expect(parsePageNumber('0')).toBe(0)
  })

  it.each(['', 'a', '1.5', '-1', '1 2'])('refuses "%s"', (input) => {
    expect(parsePageNumber(input)).toBeNull()
  })
})

describe('pagesBetween', () => {
  it('includes both ends', () => {
    expect(pagesBetween(3, 5)).toEqual([3, 4, 5])
  })

  it('is empty when the end comes before the start', () => {
    expect(pagesBetween(5, 3)).toEqual([])
  })
})

describe('parsePageList', () => {
  it('sorts the pages and drops repeats', () => {
    expect(parsePageList('9, 1,4,1')).toEqual({ pages: [1, 4, 9] })
  })

  it('ignores empty parts', () => {
    expect(parsePageList('1,, 2,')).toEqual({ pages: [1, 2] })
  })

  it.each(['', ' , ', 'a', '1, x'])('refuses "%s" as a bad format', (input) => {
    expect(parsePageList(input)).toEqual({ error: 'format' })
  })

  it('refuses page 0', () => {
    expect(parsePageList('0')).toEqual({ error: 'too_low' })
  })

  it('refuses pages past the last one', () => {
    expect(parsePageList('1, 11', 10)).toEqual({ error: 'too_high' })
    expect(parsePageList(`${MAX_PAGE_NUMBER + 1}`)).toEqual({ error: 'too_high' })
    expect(parsePageList(`${MAX_PAGE_NUMBER}`)).toEqual({ pages: [MAX_PAGE_NUMBER] })
  })
})

describe('selectedPages', () => {
  const values = { pageList: '', skipPages: '', pageCount: 150 }
  it('uses the entire document by default', () => expect(selectedPages(values)).toBeNull())
  it('combines ranges, overlaps and specific pages', () => {
    expect(selectedPages({ ...values, pageCount: 500, pageList: '10-15, 30/50, 100, 150, 14–17' })).toEqual([
      ...pagesBetween(10, 17),
      ...pagesBetween(30, 50),
      100,
      150,
    ])
  })
  it('subtracts skips last without requiring ranges to be split', () => {
    expect(selectedPages({ ...values, pageList: '1-100,110,120', skipPages: '50, 56' })).toEqual([
      ...pagesBetween(1, 49),
      ...pagesBetween(51, 55),
      ...pagesBetween(57, 100),
      110,
      120,
    ])
  })
  it('subtracts from all pages or from an explicit list before page count arrives', () => {
    expect(selectedPages({ ...values, pageCount: 5, skipPages: '2-4' })).toEqual([1, 5])
    expect(selectedPages({ ...values, pageCount: null, pageList: '2,4', skipPages: '4' })).toEqual([2])
  })
  it('never sends invalid input as an all-page request', () =>
    expect(() => selectedPages({ ...values, pageList: '2-1' })).toThrow(RangeError))
})
