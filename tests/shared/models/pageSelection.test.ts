import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { checkPageSelection, pageSelectionShape } from '@/shared/models/pageSelection'

const schema = z.object(pageSelectionShape).superRefine(checkPageSelection)

const values = (changes: Partial<z.infer<typeof schema>> = {}) => ({
  pageCount: null,
  pagesMode: 'all' as const,
  pageFrom: '',
  pageTo: '',
  pageList: '',
  ...changes,
})

/** Messages of the issues, by field path. */
const issues = (input: ReturnType<typeof values>) => {
  const result = schema.safeParse(input)
  return Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))
}

describe('checkPageSelection', () => {
  it('accepts all pages without looking at the other fields', () => {
    expect(issues(values({ pagesMode: 'all', pageFrom: 'x', pageList: 'x' }))).toEqual({})
  })

  it('accepts a range inside the document', () => {
    expect(issues(values({ pagesMode: 'range', pageFrom: '2', pageTo: '4', pageCount: 5 }))).toEqual({})
  })

  it('needs both ends of a range', () => {
    expect(issues(values({ pagesMode: 'range', pageFrom: '', pageTo: ' ' }))).toEqual({
      pageFrom: 'Enter the first page.',
      pageTo: 'Enter the last page.',
    })
  })

  it('needs whole numbers that exist in the document', () => {
    expect(issues(values({ pagesMode: 'range', pageFrom: 'a', pageTo: '0' }))).toEqual({
      pageFrom: 'Use a whole page number.',
      pageTo: 'Pages start at 1.',
    })
    expect(issues(values({ pagesMode: 'range', pageFrom: '1', pageTo: '9', pageCount: 5 }))).toEqual({
      pageTo: 'The last page is 5.',
    })
  })

  it('needs the end of a range to come after its start', () => {
    expect(issues(values({ pagesMode: 'range', pageFrom: '4', pageTo: '2' }))).toEqual({
      pageTo: 'End at page 4 or after it.',
    })
  })

  it('accepts a list of pages', () => {
    expect(issues(values({ pagesMode: 'list', pageList: '1, 3' }))).toEqual({})
  })

  it('explains why a list is refused', () => {
    expect(issues(values({ pagesMode: 'list', pageList: ' ' }))).toEqual({
      pageList: 'Enter the page numbers.',
    })
    expect(issues(values({ pagesMode: 'list', pageList: '1, x' }))).toEqual({
      pageList: 'Use page numbers separated by commas, such as 1, 4, 9.',
    })
    expect(issues(values({ pagesMode: 'list', pageList: '0' }))).toEqual({ pageList: 'Pages start at 1.' })
    expect(issues(values({ pagesMode: 'list', pageList: '9', pageCount: 5 }))).toEqual({
      pageList: 'The last page is 5.',
    })
  })
})
