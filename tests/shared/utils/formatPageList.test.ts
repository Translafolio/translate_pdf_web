import { describe, expect, it } from 'vitest'
import { formatPageList } from '@/shared/utils/formatPageList'

describe('formatPageList', () => {
  it('joins consecutive pages into ranges', () => {
    expect(formatPageList([1, 2, 3, 7, 9, 10])).toBe('1–3, 7, 9–10')
  })

  it('sorts the pages and drops repeats', () => {
    expect(formatPageList([9, 1, 2, 2, 3])).toBe('1–3, 9')
  })

  it('writes a single page alone', () => {
    expect(formatPageList([4])).toBe('4')
  })

  it('writes nothing without pages', () => {
    expect(formatPageList([])).toBe('')
  })
})
