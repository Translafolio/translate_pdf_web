import { describe, expect, it } from 'vitest'
import { makeJob, makeRun, step } from '@support/factories'
import { currentStep, isJobCancelable, isJobDone, jobAnnouncement, jobStage } from '@/shared/utils/jobs/jobStage'

const failure = { message: 'No can do', needsSettings: true }

describe('jobStage', () => {
  it('follows the life of a job', () => {
    expect(jobStage(makeJob({ failure }))).toBe('error')
    expect(jobStage(makeJob({ upload: { loaded: 1, total: 2 } }))).toBe('uploading')
    expect(jobStage(makeJob())).toBe('starting')
    expect(jobStage(makeJob({ run: makeRun({ status: 'queued' }) }))).toBe('queued')
    expect(jobStage(makeJob({ run: makeRun({ status: 'running' }) }))).toBe('running')
    expect(jobStage(makeJob({ run: makeRun({ status: 'running', rendering: true }) }))).toBe('updating')
    expect(jobStage(makeJob({ run: makeRun({ status: 'completed' }) }))).toBe('completed')
    expect(jobStage(makeJob({ run: makeRun({ status: 'failed' }) }))).toBe('failed')
    expect(jobStage(makeJob({ run: makeRun({ status: 'canceled' }) }))).toBe('canceled')
  })

  it('knows which stages can be canceled and which close on their own', () => {
    expect(['uploading', 'queued', 'running', 'updating'].every((stage) => isJobCancelable(stage as never))).toBe(true)
    expect(['starting', 'completed', 'failed', 'canceled', 'error'].some((stage) => isJobCancelable(stage as never))).toBe(false)
    expect(isJobDone('completed')).toBe(true)
    expect(isJobDone('canceled')).toBe(true)
    expect(isJobDone('failed')).toBe(false)
  })

  describe('currentStep', () => {
    it('is the running step, or the last one that started', () => {
      const steps = [step({ name: 'ocr', status: 'completed' }), step({ name: 'translation', status: 'running' })]
      expect(currentStep(makeJob({ run: makeRun({ steps }) }))?.name).toBe('translation')
      const stopped = [step({ name: 'ocr', status: 'completed' }), step({ name: 'translation', status: 'stopped' }), step({ name: 'rendering' })]
      expect(currentStep(makeJob({ run: makeRun({ steps: stopped }) }))?.name).toBe('translation')
    })

    it('is null before anything started', () => {
      expect(currentStep(makeJob())).toBeNull()
      expect(currentStep(makeJob({ run: makeRun() }))).toBeNull()
    })
  })

  describe('jobAnnouncement', () => {
    it('names the step while running, and the stage otherwise', () => {
      const running = makeRun({ status: 'running', steps: [step({ name: 'ocr', status: 'running' })] })
      expect(jobAnnouncement(makeJob({ run: running }))).toBe('book.pdf: OCR')
      expect(jobAnnouncement(makeJob({ run: makeRun({ status: 'running' }) }))).toMatch(/^book\.pdf: /)
      expect(jobAnnouncement(makeJob({ run: makeRun({ status: 'completed' }) }))).toMatch(/^book\.pdf: /)
    })
  })
})
