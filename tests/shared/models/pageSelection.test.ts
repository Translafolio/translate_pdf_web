import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { checkPageSelection, pageSelectionShape } from '@/shared/models/pageSelection'

const schema = z.object(pageSelectionShape).superRefine(checkPageSelection)

const values = (changes: Partial<z.infer<typeof schema>> = {}) => ({
  pageCount: null,
  skipPages: '',
  pageList: '',
  ...changes,
})

/** Messages of the issues, by field path. */
const issues = (input: ReturnType<typeof values>) => {
  const result = schema.safeParse(input)
  return Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))
}

describe('checkPageSelection', () => {
  it('accepts all pages or a combination', () => {
    expect(issues(values())).toEqual({})
    expect(issues(values({ pageList: '1-100,110,120', skipPages: '50,56', pageCount: 150 }))).toEqual({})
  })
  it.each(['x', '10-2', '3-', '-1', '1-2-3', '1.5', '2,a'])('refuses malformed ranges %s', (pageList) => {
    expect(issues(values({ pageList }))).toHaveProperty('pageList')
  })
  it('checks both fields against the API and document limits', () => {
    expect(issues(values({ pageList: '0' }))).toEqual({ pageList: 'Pages start at 1.' })
    expect(issues(values({ pageList: '1501' }))).toEqual({ pageList: 'The last page is 1500.' })
    expect(issues(values({ skipPages: '2-6', pageCount: 5 }))).toEqual({ skipPages: 'The last page is 5.' })
    expect(issues(values({ skipPages: '2' }))).toHaveProperty('skipPages')
    expect(issues(values({ skipPages: '2', pageCount: 1501 }))).toHaveProperty('skipPages')
    expect(issues(values({ pageList: '2', skipPages: '1-3' }))).toEqual({
      skipPages: 'Leave at least one page selected.',
    })
  })
})
