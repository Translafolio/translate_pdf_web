import { describe, expect, it } from 'vitest'
import { matchOptions, normalizeSearch } from '@/shared/utils/search/matchOptions'

const names = ['Español', 'Spanish', 'Portuguese', 'Old Spanish']
const same = (name: string) => name

describe('normalizeSearch', () => {
  it('lowercases, drops accents and trims', () => {
    expect(normalizeSearch('  Español ')).toBe('espanol')
  })
})

describe('matchOptions', () => {
  it('returns every item for an empty query', () => {
    expect(matchOptions(names, '  ', same)).toEqual(names)
    expect(matchOptions(names, '', same)).not.toBe(names)
  })

  it('finds accented text without accents', () => {
    expect(matchOptions(names, 'espanol', same)).toEqual(['Español'])
  })

  it('puts the items that start with the query first, keeping the order otherwise', () => {
    expect(matchOptions(names, 'span', same)).toEqual(['Spanish', 'Español', 'Old Spanish'])
  })

  it('needs every word of the query', () => {
    expect(matchOptions(names, 'old span', same)).toEqual(['Old Spanish'])
    expect(matchOptions(names, 'old port', same)).toEqual([])
  })

  it('reads the text of any kind of item', () => {
    expect(matchOptions([{ label: 'Alpha' }, { label: 'Beta' }], 'bet', (item) => item.label)).toEqual([{ label: 'Beta' }])
  })
})
