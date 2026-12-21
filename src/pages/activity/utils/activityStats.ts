import type { RunStatusFilter } from '../../../app/searchParams'
import type { Run } from '../../../shared/models/api'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'

const DAY_MS = 86_400_000

/** Local calendar day, such as "2026-12-21". */
export const dayKey = (time: number) => {
  const date = new Date(time)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** The last `days` local days, oldest first, ending today. */
export const lastDays = (days: number, now: number) =>
  Array.from({ length: days }, (_, index) => {
    const time = now - (days - 1 - index) * DAY_MS
    return { key: dayKey(time), time }
  })

/** Pages a run has processed: the rendering step's, else the step furthest along. */
export const runPages = (run: Run) => {
  const rendering = run.steps.find((step) => step.name === 'rendering')
  if (rendering?.total_pages && rendering.status === 'completed') {
    return { done: rendering.total_pages, total: rendering.total_pages }
  }
  const current = run.steps.find((step) => step.status === 'running') ?? run.steps.find((step) => step.total_pages)
  return { done: current?.completed_pages ?? 0, total: current?.total_pages ?? run.options.pages?.length ?? null }
}

export const filterRuns = (runs: Run[], status: RunStatusFilter | undefined) => {
  if (status === 'running') return runs.filter((run) => !isRunSettled(run))
  if (status === 'failed') return runs.filter((run) => run.status === 'failed')
  return runs
}

/** Totals per local day of the runs that finished then. */
export const perDay = (runs: Run[], value: (run: Run) => number) => {
  const totals = new Map<string, number>()
  for (const run of runs) {
    if (run.status !== 'completed' || !run.finished_at) continue
    const key = dayKey(Date.parse(run.finished_at))
    totals.set(key, (totals.get(key) ?? 0) + value(run))
  }
  return totals
}
