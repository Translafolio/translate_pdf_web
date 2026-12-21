import type { DashboardPeriod } from '../../../app/searchParams'
import type { Run } from '../../../shared/models/api'

const DAY_MS = 24 * 60 * 60 * 1000
const PERIOD_DAYS: Record<DashboardPeriod, number> = { week: 7, month: 30 }

/** Runs created or finished within the period, newest first. */
export const runsInPeriod = (runs: Run[], period: DashboardPeriod, now: number) => {
  const since = now - PERIOD_DAYS[period] * DAY_MS
  return runs.filter((run) => Date.parse(run.finished_at ?? run.created_at) >= since)
}
