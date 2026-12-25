import { describe, expect, it } from 'vitest'
import { makeJob, makeRun, step } from '@support/factories'
import { canRetry, jobView, toProgressSteps } from '@/shared/utils/jobs/jobView'

const failure = { message: 'No can do', needsSettings: true }

describe('jobView', () => {
  const running = (completed: number, total: number | null) =>
    makeRun({ status: 'running', steps: [step({ name: 'ocr', status: 'running', completed_pages: completed, total_pages: total })] })

  it('shows the upload', () => {
    const view = jobView(makeJob({ upload: { loaded: 1, total: 4 } }))
    expect(view).toMatchObject({ stage: 'uploading', tone: 'progress', description: 'Uploading · 25%', progress: 0.25, steps: [] })
    expect(jobView(makeJob({ upload: { loaded: 0, total: 0 } })).progress).toBe(0)
    expect(jobView(makeJob({ upload: { loaded: 0, total: 0 } })).description).toMatch(/0%$/)
  })

  it('starts, queues and updates', () => {
    expect(jobView(makeJob())).toMatchObject({ stage: 'starting', progress: 0, steps: [] })
    expect(jobView(makeJob({ run: makeRun({ status: 'queued' }) }))).toMatchObject({ stage: 'queued', tone: 'progress' })
    expect(jobView(makeJob({ run: makeRun({ status: 'queued' }) })).steps).toHaveLength(3)

    const updating = makeRun({ status: 'completed', rendering: true, steps: [step({ name: 'rendering', status: 'running', completed_pages: 1, total_pages: 2 })] })
    const view = jobView(makeJob({ run: updating }))
    expect(view).toMatchObject({ stage: 'updating', progress: 0.5 })
    expect(view.steps.map((s) => s.id)).toEqual(['rendering'])
  })

  it('describes the running step with its pages when known', () => {
    expect(jobView(makeJob({ run: running(2, 8) })).description).toBe('OCR · 2 of 8 pages')
    expect(jobView(makeJob({ run: running(2, null) })).description).toBe('OCR')
    expect(jobView(makeJob({ run: makeRun({ status: 'running' }) })).description).toBeTruthy()
  })

  it('describes the end of a run', () => {
    expect(jobView(makeJob({ run: makeRun({ status: 'completed' }) }))).toMatchObject({ tone: 'success', description: expect.stringContaining('JA→EN') })
    expect(jobView(makeJob({ run: makeRun({ status: 'completed', cache_hit: true }) })).description).toContain('JA→EN')
    const renderFailed = makeRun({ status: 'completed', steps: [step({ name: 'rendering', status: 'failed' })] })
    expect(jobView(makeJob({ run: renderFailed })).description).not.toContain('JA→EN')
    expect(jobView(makeJob({ run: makeRun({ status: 'canceled' }) })).tone).toBe('neutral')
  })

  it('explains a failed run and says when the fix is in the settings', () => {
    const view = jobView(makeJob({ run: makeRun({ status: 'failed', error: 'translation_failed' }) }))
    expect(view).toMatchObject({ tone: 'danger', needsSettings: true })
    expect(jobView(makeJob({ run: makeRun({ status: 'failed', error: 'timed_out' }) })).needsSettings).toBe(false)
  })

  it('shows the failure of a job that never got a run', () => {
    expect(jobView(makeJob({ failure }))).toMatchObject({ stage: 'error', description: 'No can do', needsSettings: true })
    expect(jobView(makeJob({ failure: { message: 'x', needsSettings: false } })).needsSettings).toBe(false)
  })

  it('does not need settings in the other stages', () => {
    expect(jobView(makeJob()).needsSettings).toBe(false)
  })
})

describe('toProgressSteps', () => {
  it('maps the steps of a run, or only one of them', () => {
    const run = makeRun({ steps: [step({ name: 'ocr', status: 'completed', completed_pages: 3, cached_pages: 1, total_pages: 3 }), step({ name: 'translation' })] })
    expect(toProgressSteps(run)).toHaveLength(2)
    expect(toProgressSteps(run, 'ocr')).toEqual([
      { id: 'ocr', label: 'OCR', status: 'completed', completed: 3, cached: 1, total: 3 },
    ])
  })
})

describe('canRetry', () => {
  it('needs a failed job with something to start again from', () => {
    const run = makeRun({ status: 'failed' })
    expect(canRetry(makeJob({ run }), 'failed')).toBe(true)
    expect(canRetry(makeJob({ options: run.options }), 'error')).toBe(true)
    expect(canRetry(makeJob({ run, fileId: null, source: { kind: 'stored', file: { id: 'f', name: 'n' } } }), 'failed')).toBe(true)
    expect(canRetry(makeJob({ run, fileId: null, source: null }), 'failed')).toBe(false)
    expect(canRetry(makeJob({ run: null, options: null }), 'failed')).toBe(false)
    expect(canRetry(makeJob({ run }), 'running')).toBe(false)
  })
})
