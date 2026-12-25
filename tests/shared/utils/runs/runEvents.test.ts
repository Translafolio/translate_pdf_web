import { describe, expect, it } from 'vitest'
import { makeEvent, makeRun, step } from '@support/factories'
import type { Run, RunEvent } from '@/shared/models/api'
import {
  applyRunEvent,
  blankRun,
  isRunSettled,
  isSettledStatus,
  renderingFailed,
  renderingSucceeded,
} from '@/shared/utils/runs/runEvents'

const statuses = (run: Run) => run.steps.map((candidate) => candidate.status)
const replay = (run: Run, events: RunEvent[]) => events.reduce(applyRunEvent, blankRun(run))

describe('settled runs', () => {
  it('knows the end statuses', () => {
    expect(isSettledStatus('completed')).toBe(true)
    expect(isSettledStatus('failed')).toBe(true)
    expect(isSettledStatus('canceled')).toBe(true)
    expect(isSettledStatus('running')).toBe(false)
    expect(isSettledStatus('queued')).toBe(false)
  })

  it('is not settled while rendering again', () => {
    expect(isRunSettled(makeRun({ status: 'completed' }))).toBe(true)
    expect(isRunSettled(makeRun({ status: 'completed', rendering: true }))).toBe(false)
    expect(isRunSettled(makeRun({ status: 'running' }))).toBe(false)
  })
})

describe('blankRun', () => {
  it('goes back to before the first event and keeps what events do not carry', () => {
    const run = makeRun({
      status: 'failed',
      error: 'ocr_failed',
      error_cause: 'rate_limited',
      cache_hit: true,
      started_at: 'x',
      finished_at: 'y',
      rendering: true,
      steps: [step({ name: 'ocr', status: 'completed', completed_pages: 3, total_pages: 3 })],
    })
    const blank = blankRun(run)
    expect(blank).toMatchObject({ status: 'queued', rendering: false, cache_hit: null, error: null, error_cause: null, started_at: null, finished_at: null })
    expect(blank.steps).toEqual([step({ name: 'ocr' })])
    expect(blank.id).toBe(run.id)
  })
})

describe('applyRunEvent', () => {
  it('queues a first run with every step pending', () => {
    const run = applyRunEvent(makeRun({ steps: [step({ status: 'completed' })] }), makeEvent({ type: 'run_queued' }))
    expect(run).toMatchObject({ status: 'queued', rendering: false, finished_at: null })
    expect(statuses(run)).toEqual(['pending'])
  })

  it('renders again when queued after completion, keeping the other steps', () => {
    const done = makeRun({
      status: 'completed',
      steps: [step({ name: 'ocr', status: 'completed' }), step({ name: 'rendering', status: 'completed' })],
    })
    const run = applyRunEvent(done, makeEvent({ type: 'run_queued' }))
    expect(run.rendering).toBe(true)
    expect(statuses(run)).toEqual(['completed', 'pending'])
  })

  it('stays rendering when queued again while rendering', () => {
    const run = applyRunEvent(makeRun({ status: 'running', rendering: true }), makeEvent({ type: 'run_queued' }))
    expect(run.rendering).toBe(true)
  })

  it('starts and retries, keeping the first start time', () => {
    const started = applyRunEvent(makeRun(), makeEvent({ type: 'run_started', created_at: 'T1' }))
    expect(started).toMatchObject({ status: 'running', started_at: 'T1' })
    expect(applyRunEvent(started, makeEvent({ type: 'run_retried', created_at: 'T2' })).started_at).toBe('T1')
  })

  it('notes a cache hit', () => {
    expect(applyRunEvent(makeRun(), makeEvent({ type: 'cache_hit' })).cache_hit).toBe(true)
  })

  it('moves one step through its events, updating counts only when sent', () => {
    let run = applyRunEvent(makeRun(), makeEvent({ type: 'step_started', step: 'ocr', total_pages: 4 }))
    expect(run.status).toBe('running')
    expect(run.steps[0]).toMatchObject({ status: 'running', total_pages: 4, completed_pages: 0 })

    run = applyRunEvent(run, makeEvent({ type: 'page_completed', step: 'ocr', completed_pages: 2, cached_pages: 1 }))
    expect(run.steps[0]).toMatchObject({ status: 'running', completed_pages: 2, cached_pages: 1, total_pages: 4 })

    run = applyRunEvent(run, makeEvent({ type: 'step_completed', step: 'ocr' }))
    expect(run.steps[0]).toMatchObject({ status: 'completed', completed_pages: 2 })
    expect(statuses(run)).toEqual(['completed', 'pending', 'pending'])

    run = applyRunEvent(run, makeEvent({ type: 'step_failed', step: 'translation' }))
    expect(statuses(run)).toEqual(['completed', 'failed', 'pending'])
  })

  it('completes a run, finishing every step', () => {
    const run = applyRunEvent(makeRun({ status: 'running' }), makeEvent({ type: 'run_completed', created_at: 'T9' }))
    expect(run).toMatchObject({ status: 'completed', rendering: false, cache_hit: false, finished_at: 'T9' })
    expect(statuses(run)).toEqual(['completed', 'completed', 'completed'])
  })

  it('completes a re-render without touching the steps, and keeps a known cache hit', () => {
    const before = makeRun({ status: 'running', rendering: true, cache_hit: true, steps: [step({ status: 'failed' })] })
    const run = applyRunEvent(before, makeEvent({ type: 'run_completed' }))
    expect(run).toMatchObject({ rendering: false, cache_hit: true })
    expect(statuses(run)).toEqual(['failed'])
  })

  it('fails with the error of the event, or an internal error, stopping unfinished steps', () => {
    const running = makeRun({
      status: 'running',
      steps: [step({ status: 'completed' }), step({ name: 'translation', status: 'running' }), step({ name: 'rendering' })],
    })
    const run = applyRunEvent(running, makeEvent({ type: 'run_failed', error: 'timed_out' }))
    expect(run).toMatchObject({ status: 'failed', error: 'timed_out' })
    expect(statuses(run)).toEqual(['completed', 'stopped', 'stopped'])
    expect(applyRunEvent(running, makeEvent({ type: 'run_failed' })).error).toBe('internal_error')
  })

  it('cancels a run, stopping unfinished steps', () => {
    const run = applyRunEvent(makeRun({ status: 'running' }), makeEvent({ type: 'run_canceled', created_at: 'T5' }))
    expect(run).toMatchObject({ status: 'canceled', finished_at: 'T5' })
    expect(statuses(run)).toEqual(['stopped', 'stopped', 'stopped'])
  })

  it('rebuilds the state of a run by replaying its events', () => {
    const run = replay(makeRun({ status: 'completed' }), [
      makeEvent({ type: 'run_queued' }),
      makeEvent({ type: 'run_started', created_at: 'T1' }),
      makeEvent({ type: 'step_started', step: 'ocr', total_pages: 1 }),
      makeEvent({ type: 'run_completed', created_at: 'T2' }),
    ])
    expect(run).toMatchObject({ status: 'completed', started_at: 'T1', finished_at: 'T2' })
  })
})

describe('rendering outcome', () => {
  const rendering = (status: 'completed' | 'failed' | 'stopped') =>
    makeRun({ status: 'completed', steps: [step({ name: 'rendering', status })] })

  it('succeeded when the rendering step completed on a settled run', () => {
    expect(renderingSucceeded(rendering('completed'))).toBe(true)
    expect(renderingSucceeded(rendering('stopped'))).toBe(false)
    expect(renderingSucceeded({ ...rendering('completed'), rendering: true })).toBe(false)
    expect(renderingSucceeded({ ...rendering('completed'), status: 'failed' })).toBe(false)
  })

  it('failed when the rendering step failed on a completed run', () => {
    expect(renderingFailed(rendering('failed'))).toBe(true)
    expect(renderingFailed(rendering('completed'))).toBe(false)
    expect(renderingFailed({ ...rendering('failed'), status: 'running' })).toBe(false)
  })
})
