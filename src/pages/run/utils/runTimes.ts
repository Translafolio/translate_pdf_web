import type { Run, RunEvent, RunStepName } from '../../../shared/models/api'

const between = (from: string, to: string) => Date.parse(to) - Date.parse(from)

/** How long each step took the last time it ran, in milliseconds. A step under way counts up to `now`. */
export const stepDurations = (events: RunEvent[], now: number): Map<RunStepName, number> => {
  const started = new Map<RunStepName, string>()
  const durations = new Map<RunStepName, number>()
  for (const event of events) {
    if (event.type === 'run_failed' || event.type === 'run_canceled' || event.type === 'run_queued') {
      // The step under way ended here, without an event of its own.
      for (const [step, since] of started) durations.set(step, between(since, event.created_at))
      started.clear()
    }
    if (!event.step) continue
    if (event.type === 'step_started') started.set(event.step, event.created_at)
    const since = started.get(event.step)
    if (since && (event.type === 'step_completed' || event.type === 'step_failed')) {
      durations.set(event.step, between(since, event.created_at))
      started.delete(event.step)
    }
  }
  for (const [step, since] of started) durations.set(step, Math.max(now - Date.parse(since), 0))
  return durations
}

/**
 * When the translation itself ended. A PDF updated later with edits moves the
 * run's `finished_at`, so the first end in the history counts.
 */
export const translationEnd = (run: Run, events: RunEvent[]): string | null =>
  events.find((event) => event.type === 'run_completed')?.created_at ?? run.finished_at
