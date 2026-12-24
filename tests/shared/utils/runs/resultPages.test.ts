import { describe, expect, it } from 'vitest'
import type { Run } from '@/shared/models/api'
import { latestTranslatedRun, originalPdfPath, resultPages, translatedPdfPath } from '@/shared/utils/runs/resultPages'

const run = (changes: Partial<Run> = {}) => ({ status: 'completed', rendering: false, options: {}, ...changes }) as Run

describe('resultPages', () => {
  it('lists the chosen pages in order', () => {
    expect(resultPages(run({ options: { pages: [5, 1, 3] } as Run['options'] }), 9)).toEqual([1, 3, 5])
  })

  it.each([null, []])('lists every page when the pages are %j', (pages) => {
    expect(resultPages(run({ options: { pages } as Run['options'] }), 3)).toEqual([1, 2, 3])
  })

  it('finds the newest run with a result', () => {
    const failed = run({ status: 'failed' })
    const done = run({ status: 'completed' })
    expect(latestTranslatedRun([failed, done, run()])).toBe(done)
    expect(latestTranslatedRun([failed])).toBeNull()
    expect(latestTranslatedRun(undefined)).toBeNull()
  })

  it('escapes the ids in the paths', () => {
    expect(originalPdfPath('a/b')).toBe('/files/a%2Fb/content')
    expect(translatedPdfPath('r 1')).toBe('/runs/r%201/result')
  })
})
