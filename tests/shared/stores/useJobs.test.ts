import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile, makeRun, step } from '@support/factories'
import { useJobs } from '@/shared/stores/useJobs'

const state = () => useJobs.getState()
const job = (id: string) => state().jobs.find((candidate) => candidate.id === id)!

type NewJob = Parameters<ReturnType<typeof useJobs.getState>['add']>[0]

const add = (changes: Partial<NewJob> = {}) =>
  state().add({ fileName: 'book.pdf', fileId: null, source: null, options: null, ...changes })

beforeEach(() => state().reset())

describe('add', () => {
  it('adds a job, oldest first, with its own id', () => {
    const first = add()
    const second = add({ fileName: 'other.pdf' })
    expect(first).not.toBe(second)
    expect(state().jobs.map((j) => j.id)).toEqual([first, second])
    expect(job(first)).toMatchObject({ fileName: 'book.pdf', run: null, following: false, failure: null, collapsed: false })
  })

  it('follows a job that starts with a run that is not settled', () => {
    const id = add({ run: makeRun({ status: 'running' }) })
    expect(job(id).following).toBe(true)
    expect(add({ run: makeRun({ status: 'completed' }) })).toBeTruthy()
    expect(state().jobs[1].following).toBe(false)
  })

  it('announces a new job as starting', () => {
    add()
    expect(state().announcement).toBe('book.pdf: starting')
  })
})

describe('progress of a job', () => {
  it('keeps the upload, then replaces it with the stored file', () => {
    const id = add()
    state().setUpload(id, { loaded: 1, total: 2 })
    expect(job(id).upload).toEqual({ loaded: 1, total: 2 })
    state().setFile(id, makeFile({ id: 'f9', name: 'stored.pdf' }))
    expect(job(id)).toMatchObject({ upload: null, fileId: 'f9', fileName: 'stored.pdf' })
  })

  it('sets the run, and follows it only when told to', () => {
    const id = add()
    state().setRun(id, makeRun({ file_id: 'f2', status: 'queued' }), true)
    expect(job(id)).toMatchObject({ fileId: 'f2', following: true })
    state().setRun(id, makeRun({ status: 'running' }))
    expect(job(id).following).toBe(true)
    state().stopFollowing(id)
    expect(job(id).following).toBe(false)
  })

  it('announces the step of a run, but not every update of the same step', () => {
    const id = add()
    const running = (completed: number) =>
      makeRun({ status: 'running', steps: [step({ name: 'ocr', status: 'running', completed_pages: completed, total_pages: 9 })] })
    state().setRun(id, running(1))
    expect(state().announcement).toBe('book.pdf: OCR')
    const before = state().announcement
    state().setRun(id, running(2))
    expect(state().announcement).toBe(before)
  })

  it('records a failure, which ends the upload', () => {
    const id = add()
    state().setUpload(id, { loaded: 1, total: 2 })
    state().fail(id, { message: 'No', needsSettings: false })
    expect(job(id)).toMatchObject({ upload: null, failure: { message: 'No', needsSettings: false } })
  })

  it('sets and clears a notice', () => {
    const id = add()
    state().setNotice(id, 'Download failed')
    expect(job(id).notice).toBe('Download failed')
    state().setNotice(id, null)
    expect(job(id).notice).toBeNull()
  })

  it('starts a job over', () => {
    const id = add()
    state().setRun(id, makeRun(), true)
    state().fail(id, { message: 'No', needsSettings: false })
    state().setNotice(id, 'x')
    state().toggleCollapsed(id)
    state().restart(id, null)
    expect(job(id)).toMatchObject({ run: null, following: false, failure: null, notice: null, upload: null, collapsed: false, options: null })
  })

  it('collapses and expands', () => {
    const id = add()
    state().toggleCollapsed(id)
    expect(job(id).collapsed).toBe(true)
    state().toggleCollapsed(id)
    expect(job(id).collapsed).toBe(false)
  })

  it('leaves the other jobs alone', () => {
    const first = add()
    const second = add()
    state().toggleCollapsed(first)
    expect(job(second).collapsed).toBe(false)
  })
})

describe('dismiss and reset', () => {
  it('removes one job, or all of them with the announcement', () => {
    const first = add()
    add()
    state().dismiss(first)
    expect(state().jobs).toHaveLength(1)
    state().reset()
    expect(state()).toMatchObject({ jobs: [], announcement: '' })
  })

  it('does not announce for a job that is gone', () => {
    state().setRun('missing', makeRun())
    expect(state().announcement).toBe('')
  })
})
