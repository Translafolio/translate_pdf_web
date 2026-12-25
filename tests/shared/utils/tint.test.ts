import { describe, expect, it } from 'vitest'
import { TINTS, tintForName } from '@/shared/utils/tint'

describe('tintForName', () => {
  it('always gives the same tint to the same name', () => {
    expect(tintForName('Manga')).toBe(tintForName('Manga'))
  })

  it('picks one of the known tints', () => {
    for (const name of ['', 'a', 'Reports', 'Ñandú 日本語', 'x'.repeat(500)]) {
      expect(TINTS).toContain(tintForName(name))
    }
  })

  it('spreads different names over several tints', () => {
    const names = Array.from({ length: 50 }, (_, index) => `folder ${index}`)
    expect(new Set(names.map(tintForName)).size).toBeGreaterThan(1)
  })

  it('gives the first tint to an empty name', () => {
    expect(tintForName('')).toBe(TINTS[0])
  })
})
