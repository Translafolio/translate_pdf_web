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
  const values = { pagesMode: 'all' as const, pageFrom: '1', pageTo: '3', pageList: '2, 5' }

  it('is null for all pages', () => {
    expect(selectedPages(values)).toBeNull()
  })

  it('lists the pages of a range', () => {
    expect(selectedPages({ ...values, pagesMode: 'range' })).toEqual([1, 2, 3])
  })

  it('is null for a range with a missing end', () => {
    expect(selectedPages({ ...values, pagesMode: 'range', pageTo: '' })).toBeNull()
    expect(selectedPages({ ...values, pagesMode: 'range', pageFrom: 'x' })).toBeNull()
  })

  it('lists the pages of a list', () => {
    expect(selectedPages({ ...values, pagesMode: 'list' })).toEqual([2, 5])
  })

  it('is null for a list that does not parse', () => {
    expect(selectedPages({ ...values, pagesMode: 'list', pageList: 'oops' })).toBeNull()
  })
})
