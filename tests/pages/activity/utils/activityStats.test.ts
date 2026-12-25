import { describe, expect, it } from 'vitest'
import { completedRun, failedRun, makeRun, runningRun, step } from '@support/factories'
import { dayKey, filterRuns, lastDays, perDay, runPages } from '@/pages/activity/utils/activityStats'

describe('dayKey', () => {
  it('names the local day', () => {
    expect(dayKey(new Date(2026, 0, 5, 12).getTime())).toBe('2026-01-05')
  })
})

describe('lastDays', () => {
  it('lists the last days, oldest first, ending today', () => {
    const now = new Date(2026, 5, 10, 12).getTime()
    expect(lastDays(3, now).map(({ key }) => key)).toEqual(['2026-06-08', '2026-06-09', '2026-06-10'])
  })
})

describe('runPages', () => {
  it('reads a run’s pages from the rendering step once it is done', () => {
    expect(runPages(completedRun())).toEqual({ done: 8, total: 8 })
  })

  it('reads them from the step that is running', () => {
    expect(runPages(runningRun())).toEqual({ done: 2, total: 4 })
  })

  it('reads them from the first step with pages when none runs', () => {
    expect(runPages(makeRun({ steps: [step({ name: 'ocr', status: 'completed', completed_pages: 3, total_pages: 3 })] }))).toEqual({ done: 3, total: 3 })
  })

  it('falls back to the pages the run asked for, or to nothing', () => {
    const base = makeRun()
    expect(runPages({ ...base, options: { ...base.options, pages: [1, 2] } })).toEqual({ done: 0, total: 2 })
    expect(runPages(base)).toEqual({ done: 0, total: null })
  })
})

describe('filterRuns', () => {
  it('filters runs by status', () => {
    const runs = [runningRun(), completedRun(), failedRun()]
    expect(filterRuns(runs, undefined)).toHaveLength(3)
    expect(filterRuns(runs, 'running').map((run) => run.id)).toEqual(['run-live'])
    expect(filterRuns(runs, 'failed').map((run) => run.id)).toEqual(['run-bad'])
  })
})

describe('perDay', () => {
  it('adds up what finished each day, skipping runs that did not complete', () => {
    const totals = perDay([completedRun(), completedRun({ id: 'again' }), runningRun(), completedRun({ id: 'no-end', finished_at: null })], () => 1)
    expect([...totals.values()]).toEqual([2])
  })
})
