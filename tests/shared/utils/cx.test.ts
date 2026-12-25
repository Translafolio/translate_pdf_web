import { describe, expect, it } from 'vitest'
import { cx } from '@/shared/utils/cx'

describe('cx', () => {
  it('joins class names with a space', () => {
    expect(cx('a', 'b')).toBe('a b')
  })

  it('skips falsy entries', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b')
  })

  it('returns an empty string without names', () => {
    expect(cx()).toBe('')
  })
})
