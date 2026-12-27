import type { RunEvent, TextExtraction } from '../../../../shared/models/api'
import { isSettledStatus } from '../../../../shared/utils/runs/runEvents'

export const isExtractionSettled = (extraction: TextExtraction) => isSettledStatus(extraction.status)

/** The extraction as it was before its first event, to replay its stream onto. */
export const blankExtraction = (extraction: TextExtraction): TextExtraction => ({
  ...extraction,
  status: 'queued',
  completed_pages: 0,
  cached_pages: 0,
  total_pages: null,
  error: null,
  error_cause: null,
  provider_diagnostic: null,
  started_at: null,
  finished_at: null,
})

const withCounts = (extraction: TextExtraction, event: RunEvent): TextExtraction => ({
  ...extraction,
  completed_pages: event.completed_pages ?? extraction.completed_pages,
  cached_pages: event.cached_pages ?? extraction.cached_pages,
  total_pages: event.total_pages ?? extraction.total_pages,
})

/** Applies one event of `GET /text-extractions/{id}/events/stream`. */
export const applyExtractionEvent = (extraction: TextExtraction, event: RunEvent): TextExtraction => {
  switch (event.type) {
    case 'run_queued':
      // Again after its worker was lost: the reading starts over.
      return { ...blankExtraction(extraction), started_at: extraction.started_at }
    case 'run_started':
    case 'run_retried':
      return { ...extraction, status: 'running', started_at: extraction.started_at ?? event.created_at }
    case 'step_started':
    case 'page_completed':
      return { ...withCounts(extraction, event), status: 'running' }
    case 'cache_hit':
    case 'step_completed':
    case 'step_failed':
      return withCounts(extraction, event)
    case 'run_completed':
      return { ...extraction, status: 'completed', finished_at: event.created_at }
    case 'run_failed':
      return { ...extraction, status: 'failed', error: event.error ?? 'internal_error', finished_at: event.created_at }
    case 'run_canceled':
      return { ...extraction, status: 'canceled', finished_at: event.created_at }
  }
}
