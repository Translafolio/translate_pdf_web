import { describe, expect, it } from 'vitest'
import { makeRun, step } from '@support/factories'
import { finishedSince, runActivity } from '@/shared/utils/runs/runActivity'

describe('runActivity', () => {
  it('describes a run in each state', () => {
    expect(runActivity(makeRun({ status: 'queued' }))).toMatchObject({ tone: 'info', summary: 'Waiting to start' })
    expect(runActivity(makeRun({ status: 'running' }))).toMatchObject({ tone: 'info', summary: 'Translating' })
    expect(runActivity(makeRun({ status: 'running', rendering: true }))).toMatchObject({ summary: 'Updating the PDF' })
    expect(runActivity(makeRun({ status: 'canceled' }))).toMatchObject({ tone: 'neutral', summary: 'Canceled' })
    expect(runActivity(makeRun({ status: 'completed' }))).toMatchObject({ tone: 'success', summary: 'Translated · JA→EN' })
  })

  it('says when a finished render failed', () => {
    const run = makeRun({ status: 'completed', steps: [step({ name: 'rendering', status: 'failed' })] })
    expect(runActivity(run)).toMatchObject({ tone: 'danger', summary: 'building the PDF failed' })
  })

  it('gives the reason of a failure when there is one', () => {
    expect(runActivity(makeRun({ status: 'failed', error: 'timed_out' }))).toMatchObject({
      tone: 'danger',
      summary: 'Failed: took too long',
    })
    expect(runActivity(makeRun({ status: 'failed', error: null }))).toMatchObject({ summary: 'Failed' })
  })

  it('dates a run by when it finished, or when it was created', () => {
    expect(runActivity(makeRun({ finished_at: '2026-06-01T11:00:00Z' })).at).toBe('2026-06-01T11:00:00Z')
    expect(runActivity(makeRun()).at).toBe('2026-06-01T10:00:00Z')
  })
})

describe('finishedSince', () => {
  it('keeps the runs that finished after the time', () => {
    const before = makeRun({ id: 'a', finished_at: '2026-06-01T10:00:00Z' })
    const after = makeRun({ id: 'b', finished_at: '2026-06-01T12:00:00Z' })
    const open = makeRun({ id: 'c', finished_at: null })
    expect(finishedSince([before, after, open], Date.parse('2026-06-01T11:00:00Z'))).toEqual([after])
  })
})
