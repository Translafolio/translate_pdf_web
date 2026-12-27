import type { Run, RunEvent, RunStatus, RunStep, RunStepName } from '../../models/api'

const SETTLED_STATUSES = new Set<RunStatus>(['completed', 'failed', 'canceled'])

export const isSettledStatus = (status: RunStatus) => SETTLED_STATUSES.has(status)

/** Finished, and not rendering edited pages again either. */
export const isRunSettled = (run: Run) => isSettledStatus(run.status) && !run.rendering

const pendingStep = (name: RunStepName): RunStep => ({
  name,
  status: 'pending',
  completed_pages: 0,
  cached_pages: 0,
  total_pages: null,
})

/**
 * The run as it was before its first event. A stream replays every event from
 * the start, so replaying onto this rebuilds the current state exactly. Events
 * carry no token counts, so the run keeps those it has.
 */
export const blankRun = (run: Run): Run => ({
  ...run,
  status: 'queued',
  rendering: false,
  steps: run.steps.map((step) => pendingStep(step.name)),
  cache_hit: null,
  error: null,
  error_cause: null,
  provider_diagnostic: null,
  started_at: null,
  finished_at: null,
})

const withCounts = (step: RunStep, event: RunEvent, status: RunStep['status']): RunStep => ({
  ...step,
  status,
  completed_pages: event.completed_pages ?? step.completed_pages,
  cached_pages: event.cached_pages ?? step.cached_pages,
  total_pages: event.total_pages ?? step.total_pages,
})

const updateStep = (run: Run, event: RunEvent, status: RunStep['status']): Run => ({
  ...run,
  steps: run.steps.map((step) => (step.name === event.step ? withCounts(step, event, status) : step)),
})

const stopUnfinishedSteps = (steps: RunStep[]): RunStep[] =>
  steps.map((step) => (step.status === 'running' || step.status === 'pending' ? { ...step, status: 'stopped' } : step))

/** Applies one event of `GET /runs/{id}/events/stream` (see RunEvent in the contract). */
export const applyRunEvent = (run: Run, event: RunEvent): Run => {
  switch (event.type) {
    case 'run_queued': {
      // After run_completed, a new run_queued means edited pages are rendered again.
      const rendering = run.status === 'completed' || run.rendering
      const steps = rendering
        ? run.steps.map((step) => (step.name === 'rendering' ? pendingStep('rendering') : step))
        : run.steps.map((step) => pendingStep(step.name))
      return { ...run, status: 'queued', rendering, steps, finished_at: null }
    }
    case 'run_started':
    case 'run_retried':
      return { ...run, status: 'running', started_at: run.started_at ?? event.created_at }
    case 'cache_hit':
      return { ...run, cache_hit: true }
    case 'step_started':
      return { ...updateStep(run, event, 'running'), status: 'running' }
    case 'page_completed':
      return updateStep(run, event, 'running')
    case 'step_completed':
      return updateStep(run, event, 'completed')
    case 'step_failed':
      // A failed re-render ends with run_completed: the run keeps its previous result.
      return updateStep(run, event, 'failed')
    case 'run_completed':
      return {
        ...run,
        status: 'completed',
        rendering: false,
        cache_hit: run.cache_hit ?? false,
        finished_at: event.created_at,
        steps: run.rendering ? run.steps : run.steps.map((step) => ({ ...step, status: 'completed' })),
      }
    case 'run_failed':
      return {
        ...run,
        status: 'failed',
        rendering: false,
        error: event.error ?? 'internal_error',
        finished_at: event.created_at,
        steps: stopUnfinishedSteps(run.steps),
      }
    case 'run_canceled':
      return { ...run, status: 'canceled', rendering: false, finished_at: event.created_at, steps: stopUnfinishedSteps(run.steps) }
  }
}

/** Whether the PDF shows the edits of the last re-render. A canceled one leaves its step stopped. */
export const renderingSucceeded = (run: Run) =>
  run.status === 'completed' &&
  !run.rendering &&
  run.steps.some((step) => step.name === 'rendering' && step.status === 'completed')

/** Whether re-rendering edited pages failed: the run stayed completed with its old result. */
export const renderingFailed = (run: Run) =>
  run.status === 'completed' && run.steps.some((step) => step.name === 'rendering' && step.status === 'failed')
