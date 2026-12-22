import { RUN_ERROR_SHORT } from '../../../shared/constants/activityLabels'
import type { RunEvent } from '../../../shared/models/api'
import { formatDuration } from '../../../shared/utils/format'
import { STEP_NAMES, TIMELINE_COPY } from '../constants/runCopy'

export type TimelineItem = {
  id: number
  at: string
  label: string
  detail: string | null
  tone: 'success' | 'danger' | 'info' | 'neutral'
  /** One page of a step: left out unless every page is asked for. */
  isPage: boolean
}

type TimelineText = Pick<TimelineItem, 'label' | 'detail' | 'tone'>

/** What the events before this one say about the run. */
type Past = {
  /** The translation had finished, so later events update its PDF. */
  completed: boolean
  /** The last update built its PDF. */
  updated: boolean
  /** When the step under way started. */
  stepStart: string | null
}

const text = (label: string, tone: TimelineItem['tone'] = 'neutral', detail: string | null = null): TimelineText => ({
  label,
  tone,
  detail,
})

const stepDetail = (event: RunEvent, stepStart: string | null) => {
  const parts: string[] = []
  if (event.completed_pages !== null) parts.push(TIMELINE_COPY.pageCount(event.completed_pages))
  if (event.cached_pages) parts.push(TIMELINE_COPY.fromCache(event.cached_pages))
  if (stepStart) parts.push(formatDuration(Date.parse(event.created_at) - Date.parse(stepStart)))
  return parts.length > 0 ? parts.join(' · ') : null
}

const completedText = (past: Past) => {
  if (!past.completed) return text(TIMELINE_COPY.completed, 'success')
  return past.updated ? text(TIMELINE_COPY.updated, 'success') : text(TIMELINE_COPY.updateStopped)
}

const queuedText = (event: RunEvent, past: Past) => {
  if (past.completed) return text(TIMELINE_COPY.updateQueued)
  return text(event.sequence === 1 ? TIMELINE_COPY.queued : TIMELINE_COPY.requeued)
}

const describe = (event: RunEvent, past: Past): TimelineText => {
  const step = event.step ? STEP_NAMES[event.step] : ''
  const reason = event.error ? RUN_ERROR_SHORT[event.error] : null
  switch (event.type) {
    case 'run_queued':
      return queuedText(event, past)
    case 'run_started':
      return text(TIMELINE_COPY.started, 'info')
    case 'run_retried':
      return text(TIMELINE_COPY.restarted, 'info')
    case 'cache_hit':
      return text(TIMELINE_COPY.cacheHit, 'success')
    case 'step_started':
      return text(TIMELINE_COPY.stepStarted(step), 'info')
    case 'page_completed':
      return text(TIMELINE_COPY.page(step, event.page ?? 0))
    case 'step_completed':
      return text(TIMELINE_COPY.stepCompleted(step), 'success', stepDetail(event, past.stepStart))
    case 'step_failed':
      return text(TIMELINE_COPY.stepFailed(step), 'danger', reason)
    case 'run_completed':
      return completedText(past)
    case 'run_failed':
      return text(TIMELINE_COPY.failed, 'danger', reason)
    case 'run_canceled':
      return text(TIMELINE_COPY.canceled)
  }
}

/** A run's events in words, oldest first. */
export const runTimeline = (events: RunEvent[]): TimelineItem[] => {
  const past: Past = { completed: false, updated: false, stepStart: null }
  return events.map((event) => {
    if (event.type === 'run_queued') past.updated = false
    if (event.type === 'step_started') past.stepStart = event.created_at
    const item = {
      id: event.sequence,
      at: event.created_at,
      isPage: event.type === 'page_completed',
      ...describe(event, past),
    }
    if (event.type === 'step_completed') past.updated = event.step === 'rendering'
    if (event.type === 'run_completed') past.completed = true
    return item
  })
}
