import { describe, expect, it } from 'vitest'
import { safeRedirect } from '@/shared/utils/safeRedirect'

describe('safeRedirect', () => {
  it.each([
    ['/documents', '/documents'],
    ['/documents?q=x#top', '/documents?q=x#top'],
    ['/', '/'],
  ])('keeps the path %s', (target, expected) => {
    expect(safeRedirect(target)).toBe(expected)
  })

  it.each([
    ['not a string', 42],
    ['nothing', undefined],
    ['a relative path', 'documents'],
    ['another site', 'https://evil.example'],
    ['a protocol-relative URL', '//evil.example'],
    ['a backslash host', '/\\evil.example'],
    ['a tab before the host', '/\t/evil.example'],
    ['a line break before the host', '/\n/evil.example'],
    ['a URL the parser refuses', '//['],
  ])('refuses %s', (_name, target) => {
    expect(safeRedirect(target)).toBeNull()
  })
})
