import { describe, expect, it } from 'vitest'
import { makeRun } from '@support/factories'
import { runsInPeriod } from '@/pages/dashboard/utils/activity'

describe('runsInPeriod', () => {
  const now = Date.parse('2026-06-10T12:00:00Z')
  const old = makeRun({ id: 'old', created_at: '2026-05-01T00:00:00Z' })
  const reopened = makeRun({ id: 'reopened', created_at: '2026-05-01T00:00:00Z', finished_at: '2026-06-09T00:00:00Z' })
  const lastWeek = makeRun({ id: 'week', created_at: '2026-06-05T00:00:00Z' })
  const lastMonth = makeRun({ id: 'month', created_at: '2026-05-20T00:00:00Z' })
  const runs = [old, reopened, lastWeek, lastMonth]

  it('keeps the runs created or finished in the last week', () => {
    expect(runsInPeriod(runs, 'week', now).map((run) => run.id)).toEqual(['reopened', 'week'])
  })

  it('keeps the runs created or finished in the last month', () => {
    expect(runsInPeriod(runs, 'month', now).map((run) => run.id)).toEqual(['reopened', 'week', 'month'])
  })
})
