import { ACTIVITY_LABELS, RUN_ERROR_SHORT } from '../../constants/activityLabels'
import type { Run } from '../../models/api'
import { languagePair } from './documentStatus'
import { renderingFailed } from './runEvents'
import { runFailureShort } from './runFailure'

export type ActivityTone = 'success' | 'danger' | 'info' | 'neutral'

export type RunActivity = {
  tone: ActivityTone
  /** What happened, such as "Translated · JA→EN". */
  summary: string
  /** When it happened: when the run finished, or when it was created. */
  at: string
}

const describe = (run: Run): Omit<RunActivity, 'at'> => {
  if (run.rendering) return { tone: 'info', summary: ACTIVITY_LABELS.updating }
  switch (run.status) {
    case 'queued':
      return { tone: 'info', summary: ACTIVITY_LABELS.queued }
    case 'running':
      return { tone: 'info', summary: ACTIVITY_LABELS.running }
    case 'completed':
      if (renderingFailed(run)) return { tone: 'danger', summary: RUN_ERROR_SHORT.rendering_failed }
      return { tone: 'success', summary: `${ACTIVITY_LABELS.completed} · ${languagePair(run)}` }
    case 'failed': {
      const reason = runFailureShort(run)
      return { tone: 'danger', summary: reason ? `${ACTIVITY_LABELS.failed}: ${reason}` : ACTIVITY_LABELS.failed }
    }
    case 'canceled':
      return { tone: 'neutral', summary: ACTIVITY_LABELS.canceled }
  }
}

/** One line of the activity feed for a run. */
export const runActivity = (run: Run): RunActivity => ({ ...describe(run), at: run.finished_at ?? run.created_at })

/** Runs that finished (or failed) at or after `since`, newest first. */
export const finishedSince = (runs: Run[], since: number) =>
  runs.filter((run) => run.finished_at !== null && Date.parse(run.finished_at) > since)
