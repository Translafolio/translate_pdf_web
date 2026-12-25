import { describe, expect, it } from 'vitest'
import { applyExtractionEvent, blankExtraction, isExtractionSettled } from '@/pages/tools/ocr/utils/extractionEvents'
import { makeEvent, makeExtraction } from '@support/factories'

const at = '2026-06-01T10:05:00Z'
const running = makeExtraction({ status: 'running', started_at: '2026-06-01T10:01:00Z', completed_pages: 2, cached_pages: 1, total_pages: 8 })

describe('isExtractionSettled', () => {
  it.each([
    ['queued', false],
    ['running', false],
    ['completed', true],
    ['failed', true],
    ['canceled', true],
  ] as const)('says %s is settled: %s', (status, expected) => {
    expect(isExtractionSettled(makeExtraction({ status }))).toBe(expected)
  })
})

describe('blankExtraction', () => {
  it('goes back to before the first event', () => {
    const blank = blankExtraction(makeExtraction({ ...running, error: 'internal_error', error_cause: 'rate_limited', finished_at: at }))
    expect(blank).toMatchObject({
      status: 'queued', completed_pages: 0, cached_pages: 0, total_pages: null, error: null, error_cause: null, started_at: null, finished_at: null,
    })
  })

  it('keeps what identifies the extraction', () => {
    expect(blankExtraction(makeExtraction({ id: 'ext-9', file_id: 'file-9' }))).toMatchObject({ id: 'ext-9', file_id: 'file-9' })
  })
})

describe('applyExtractionEvent', () => {
  it('starts over when queued again, but keeps when it started', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_queued' }))).toMatchObject({
      status: 'queued', completed_pages: 0, cached_pages: 0, total_pages: null, started_at: running.started_at,
    })
  })

  it('runs when started, with the time of the event if it had none', () => {
    expect(applyExtractionEvent(makeExtraction(), makeEvent({ type: 'run_started' }))).toMatchObject({ status: 'running', started_at: at })
  })

  it('keeps the first start when retried', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_retried' }))).toMatchObject({ status: 'running', started_at: running.started_at })
  })

  it('runs, with the page counts, when a step starts', () => {
    expect(applyExtractionEvent(makeExtraction(), makeEvent({ type: 'step_started', total_pages: 5 }))).toMatchObject({ status: 'running', total_pages: 5 })
  })

  it('counts a completed page, and keeps the counts the event does not give', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'page_completed', completed_pages: 3, cached_pages: 2 }))).toMatchObject({
      status: 'running', completed_pages: 3, cached_pages: 2, total_pages: 8,
    })
  })

  it.each(['cache_hit', 'step_completed', 'step_failed'] as const)('only counts on %s, without changing the status', (type) => {
    const after = applyExtractionEvent(makeExtraction({ ...running, status: 'queued' }), makeEvent({ type, completed_pages: 6, cached_pages: 4, total_pages: 9 }))
    expect(after).toMatchObject({ status: 'queued', completed_pages: 6, cached_pages: 4, total_pages: 9 })
  })

  it('completes', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_completed' }))).toMatchObject({ status: 'completed', finished_at: at })
  })

  it('fails, with the reason or a generic one', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_failed', error: 'timed_out' }))).toMatchObject({ status: 'failed', error: 'timed_out', finished_at: at })
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_failed' }))).toMatchObject({ status: 'failed', error: 'internal_error' })
  })

  it('is canceled', () => {
    expect(applyExtractionEvent(running, makeEvent({ type: 'run_canceled' }))).toMatchObject({ status: 'canceled', finished_at: at })
  })
})
