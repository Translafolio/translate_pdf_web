import { describe, expect, it } from 'vitest'
import type { StorageSort } from '@/app/searchParams'
import { storageRows, totalBytes } from '@/pages/storage/utils/storageFiles'
import { MB, makeFile } from '@support/factories'

const alpha = makeFile({ id: 'a', name: 'Alpha.pdf', size_bytes: 1 * MB, page_count: 5, created_at: '2026-06-01T10:00:00Z' })
const beta = makeFile({ id: 'b', name: 'beta.pdf', size_bytes: 3 * MB, page_count: 2, created_at: '2026-06-03T10:00:00Z' })
const gamma = makeFile({ id: 'c', name: 'gamma.pdf', size_bytes: 2 * MB, page_count: 9, created_at: '2026-06-02T10:00:00Z' })
const library = [alpha, beta, gamma]
const sorted = (sort: StorageSort) => storageRows(library, sort, undefined).map((file) => file.name)

describe('storageRows', () => {
  it.each([
    ['largest', ['beta.pdf', 'gamma.pdf', 'Alpha.pdf']],
    ['smallest', ['Alpha.pdf', 'gamma.pdf', 'beta.pdf']],
    ['newest', ['beta.pdf', 'gamma.pdf', 'Alpha.pdf']],
    ['oldest', ['Alpha.pdf', 'gamma.pdf', 'beta.pdf']],
    ['name', ['Alpha.pdf', 'beta.pdf', 'gamma.pdf']],
    ['pages', ['gamma.pdf', 'Alpha.pdf', 'beta.pdf']],
  ] as const)('orders by %s', (sort, expected) => {
    expect(sorted(sort)).toEqual(expected)
  })

  it('sorts names with numbers the way people read them', () => {
    const files = ['file10.pdf', 'file2.pdf', 'file1.pdf'].map((name) => makeFile({ name }))
    expect(storageRows(files, 'name', undefined).map((file) => file.name)).toEqual(['file1.pdf', 'file2.pdf', 'file10.pdf'])
  })

  it('leaves the files it was given in their order', () => {
    storageRows(library, 'name', undefined)
    expect(library).toEqual([alpha, beta, gamma])
  })

  it('filters by name without regard to case or accents', () => {
    expect(storageRows([makeFile({ name: 'Résumé.pdf' }), beta], 'name', ' RESUME ').map((file) => file.name)).toEqual(['Résumé.pdf'])
  })

  it('shows every file for an empty or blank query', () => {
    expect(storageRows(library, 'name', '   ')).toHaveLength(3)
    expect(storageRows(library, 'name', undefined)).toHaveLength(3)
  })

  it('shows nothing when no name matches', () => {
    expect(storageRows(library, 'name', 'zzz')).toEqual([])
  })
})

describe('totalBytes', () => {
  it('adds up the sizes', () => {
    expect(totalBytes(library)).toBe(6 * MB)
  })

  it('is zero without files', () => {
    expect(totalBytes([])).toBe(0)
  })
})
