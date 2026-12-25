import { describe, expect, it } from 'vitest'
import { cameFromCache, runModels } from '@/pages/run/utils/runModels'
import { makeRun, makeTokenUsage, step, translatedRun } from '@support/factories'

describe('runModels', () => {
  it('has no rows for a run without model settings', () => {
    expect(runModels(makeRun())).toEqual([])
  })

  it('gives each job the model of its own step, or the default', () => {
    const rows = runModels(translatedRun())
    expect(rows.map((row) => [row.id, row.settings.model])).toEqual([
      ['ocr', 'gpt-4o'],
      ['translation', 'gpt-translate'],
      ['layout', 'gpt-layout'],
      ['font_selection', 'gpt-4o'],
    ])
  })

  it('adds up the tokens of each job, or none for a job that called no model', () => {
    const rows = runModels(translatedRun({ token_usage: [makeTokenUsage(), makeTokenUsage({ prompt_tokens: 10, completion_tokens: 5 })] }))
    expect(rows[1].tokens).toMatchObject({ total: 1515, calls: 6 })
    expect(rows[0].tokens).toBeNull()
  })

  it('leaves the OCR job out when another engine read the pages', () => {
    const run = translatedRun()
    const rows = runModels({ ...run, options: { ...run.options, ocr_engine: 'rapidocr' } })
    expect(rows.map((row) => row.id)).toEqual(['translation', 'layout', 'font_selection'])
  })
})

describe('cameFromCache', () => {
  it('knows a whole PDF that came from the cache', () => {
    expect(cameFromCache(makeRun({ cache_hit: true }))).toBe(true)
  })

  it('knows a run that reused every page it read and translated, whatever its rendering did', () => {
    const cached = step({ total_pages: 4, cached_pages: 4 })
    expect(cameFromCache(makeRun({ steps: [cached, step({ name: 'rendering' })] }))).toBe(true)
  })

  it('does not call a run cached when a step has no pages, or reused only some', () => {
    expect(cameFromCache(makeRun({ steps: [step({ total_pages: null })] }))).toBe(false)
    expect(cameFromCache(makeRun({ steps: [step({ total_pages: 0 })] }))).toBe(false)
    expect(cameFromCache(makeRun({ steps: [step({ total_pages: 4, cached_pages: 1 })] }))).toBe(false)
  })
})
