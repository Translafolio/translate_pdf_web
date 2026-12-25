import { describe, expect, it } from 'vitest'
import { STEP_NAMES, TIMELINE_COPY } from '@/pages/run/constants/runCopy'
import { runTimeline } from '@/pages/run/utils/runTimeline'
import type { RunEvent } from '@/shared/models/api'
import { makeEvent } from '@support/factories'

const event = (type: RunEvent['type'], sequence: number, changes: Partial<RunEvent> = {}) =>
  makeEvent({ type, sequence, step: null, created_at: `2026-06-10T10:0${sequence}:00Z`, ...changes }) as RunEvent
const labels = (list: RunEvent[]) => runTimeline(list).map((item) => item.label)

describe('runTimeline', () => {
  it('is empty without events', () => {
    expect(runTimeline([])).toEqual([])
  })

  it('describes every kind of event, with its tone', () => {
    const list = [
      event('run_queued', 1),
      event('run_started', 2),
      event('run_retried', 3),
      event('cache_hit', 4),
      event('step_started', 5, { step: 'ocr' }),
      event('step_completed', 6, { step: 'ocr', completed_pages: 1, cached_pages: 1 }),
      event('step_failed', 7, { step: 'translation', error: 'translation_failed' }),
      event('run_failed', 8, { error: 'timed_out' }),
      event('run_canceled', 9),
    ]
    expect(labels(list)).toEqual([
      TIMELINE_COPY.queued,
      TIMELINE_COPY.started,
      TIMELINE_COPY.restarted,
      TIMELINE_COPY.cacheHit,
      TIMELINE_COPY.stepStarted(STEP_NAMES.ocr),
      TIMELINE_COPY.stepCompleted(STEP_NAMES.ocr),
      TIMELINE_COPY.stepFailed(STEP_NAMES.translation),
      TIMELINE_COPY.failed,
      TIMELINE_COPY.canceled,
    ])
    expect(runTimeline(list).map((item) => item.tone)).toEqual(['neutral', 'info', 'info', 'success', 'info', 'success', 'danger', 'danger', 'neutral'])
  })

  it('carries the id and the time of each event', () => {
    expect(runTimeline([event('run_started', 2)])[0]).toMatchObject({ id: 2, at: '2026-06-10T10:02:00Z', isPage: false })
  })

  it('details a finished step with its pages, the pages from cache and how long it took', () => {
    const list = [event('step_started', 5, { step: 'ocr' }), event('step_completed', 6, { step: 'ocr', completed_pages: 1, cached_pages: 1 })]
    expect(runTimeline(list)[1].detail).toBe('1 page · 1 from your cache · 1 min')
  })

  it('gives a step done without pages, cache or a start no detail', () => {
    const [item] = runTimeline([event('step_completed', 1, { step: 'ocr', completed_pages: null, cached_pages: 0 })])
    expect(item.detail).toBeNull()
  })

  it('gives a failed step or run the reason as its detail, when it has one', () => {
    const [step, run, none] = runTimeline([
      event('step_failed', 1, { step: 'translation', error: 'translation_failed' }),
      event('run_failed', 2, { error: 'timed_out' }),
      event('run_failed', 3, { error: null }),
    ])
    expect(step.detail).not.toBeNull()
    expect(run.detail).not.toBeNull()
    expect(none.detail).toBeNull()
  })

  it('marks a page of a step, naming page 0 when it has no number', () => {
    const [numbered, unnumbered] = runTimeline([
      event('page_completed', 1, { step: 'ocr', page: 3 }),
      event('page_completed', 2, { step: 'ocr', page: null }),
    ])
    expect(numbered).toMatchObject({ isPage: true, label: TIMELINE_COPY.page(STEP_NAMES.ocr, 3) })
    expect(unnumbered.label).toBe(TIMELINE_COPY.page(STEP_NAMES.ocr, 0))
  })

  it('leaves a step-less event’s step name empty', () => {
    expect(labels([event('page_completed', 1, { step: null })])).toEqual([TIMELINE_COPY.page('', 0)])
  })

  it('tells a queue after a worker was lost from the first one', () => {
    expect(labels([event('run_queued', 2)])).toEqual([TIMELINE_COPY.requeued])
  })

  it('tells updates of the PDF after the translation finished', () => {
    const list = [
      event('run_queued', 1),
      event('run_completed', 2),
      event('run_queued', 3),
      event('step_completed', 4, { step: 'rendering' }),
      event('run_completed', 5),
      event('run_queued', 6),
      event('run_completed', 7),
    ]
    expect(labels(list)).toEqual([
      TIMELINE_COPY.queued,
      TIMELINE_COPY.completed,
      TIMELINE_COPY.updateQueued,
      TIMELINE_COPY.stepCompleted(STEP_NAMES.rendering),
      TIMELINE_COPY.updated,
      TIMELINE_COPY.updateQueued,
      TIMELINE_COPY.updateStopped,
    ])
  })
})
