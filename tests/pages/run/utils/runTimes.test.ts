import { describe, expect, it } from 'vitest'
import { stepDurations, translationEnd } from '@/pages/run/utils/runTimes'
import type { RunEvent } from '@/shared/models/api'
import { makeEvent, translatedRun } from '@support/factories'

const at = (time: string) => `2026-06-10T${time}Z`
const event = (type: RunEvent['type'], time: string, step: RunEvent['step'] = null) =>
  makeEvent({ type, sequence: 1, step, created_at: at(time) }) as RunEvent

describe('stepDurations', () => {
  it('measures each step, counting one under way up to now', () => {
    const list = [
      event('step_started', '10:00:00', 'ocr'),
      event('step_completed', '10:01:00', 'ocr'),
      event('step_started', '10:01:00', 'translation'),
      event('step_failed', '10:03:00', 'translation'),
      event('step_started', '10:03:00', 'rendering'),
    ]
    expect([...stepDurations(list, Date.parse(at('10:10:00')))]).toEqual([
      ['ocr', 60_000],
      ['translation', 120_000],
      ['rendering', 420_000],
    ])
  })

  it('never counts a step under way as less than nothing', () => {
    expect(stepDurations([event('step_started', '11:00:00', 'ocr')], Date.parse(at('10:00:00'))).get('ocr')).toBe(0)
  })

  it.each(['run_failed', 'run_canceled', 'run_queued'] as const)('ends the step under way when the run gets %s', (end) => {
    const durations = stepDurations([event('step_started', '10:00:00', 'ocr'), event(end, '10:05:00')], Date.parse(at('11:00:00')))
    expect(durations.get('ocr')).toBe(300_000)
  })

  it('ignores a step end that never started, and events without a step', () => {
    expect(stepDurations([event('step_completed', '10:00:00', 'ocr'), event('page_completed', '10:01:00')], 0).size).toBe(0)
  })

  it('keeps the last run of a step, after a retry', () => {
    const list = [
      event('step_started', '10:00:00', 'ocr'),
      event('step_completed', '10:01:00', 'ocr'),
      event('run_queued', '10:02:00'),
      event('step_started', '10:03:00', 'ocr'),
      event('step_completed', '10:08:00', 'ocr'),
    ]
    expect(stepDurations(list, 0).get('ocr')).toBe(300_000)
  })
})

describe('translationEnd', () => {
  it('takes the first completion in the history, before any update of the PDF', () => {
    expect(translationEnd(translatedRun(), [event('run_completed', '10:05:00'), event('run_completed', '10:09:00')])).toBe(at('10:05:00'))
  })

  it('falls back to when the run finished, without a completion in the history', () => {
    const run = translatedRun()
    expect(translationEnd(run, [])).toBe(run.finished_at)
    expect(translationEnd(translatedRun({ finished_at: null }), [])).toBeNull()
  })
})
