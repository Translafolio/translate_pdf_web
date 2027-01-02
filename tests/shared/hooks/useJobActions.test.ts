import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeJob, makeRun } from '@support/factories'
import { createQueryWrapper, spyApi, type ApiInit } from '@support/queryWrapper'
import { JOB_LABELS } from '@/shared/constants/jobLabels'
import type { Problem, Run } from '@/shared/models/api'
import type { Job } from '@/shared/models/jobs'
import { useJobs } from '@/shared/stores/useJobs'
import { ApiError } from '@/shared/utils/api/ApiError'
import * as downloads from '@/shared/utils/api/downloadPdf'
import * as uploads from '@/shared/utils/api/uploadPdf'
import { useJobActions } from '@/shared/hooks/useJobActions'

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

const problem = (code: string, status = 400) => new ApiError(status, { code, status, title: 'x' } as Problem, null)

const ok = (data: unknown) => Promise.resolve({ data, response: new Response(null, { status: 200 }) })

const failed = (code: string, status = 400) =>
  Promise.resolve({ error: { code, status, title: 'x' }, response: new Response(null, { status }) })

const post = (impl: (path: string, init: ApiInit) => Promise<unknown>) => spyApi('POST').mockImplementation(impl)

const options = makeRun().options

const stored = { id: 'file-1', name: 'book.pdf' }

const running = makeRun({ status: 'running' })

const finished = makeRun({ status: 'completed' })

const jobsNow = () => useJobs.getState().jobs

const setup = () => {
  const { queryClient, wrapper } = createQueryWrapper()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined)
  const hook = renderHook(() => useJobActions(), { wrapper })
  return { actions: hook.result.current, invalidate }
}

beforeEach(() => {
  useJobs.getState().reset()
  navigate.mockReset()
})

describe('start', () => {
  it('starts a run of a stored file, followed live while it is unfinished', async () => {
    const create = post(() => ok(running))
    const { actions, invalidate } = setup()
    actions.start({ kind: 'stored', file: stored }, options)
    await waitFor(() => expect(jobsNow()[0].run).toEqual(running))
    expect(create).toHaveBeenCalledWith('/files/{file_id}/runs', {
      params: { path: { file_id: 'file-1' } },
      body: options,
    })
    expect(jobsNow()[0]).toMatchObject({ fileName: 'book.pdf', fileId: 'file-1', following: true })
    expect(invalidate).toHaveBeenCalledTimes(2)
  })

  it('does not follow a run that is already settled', async () => {
    post(() => ok(finished))
    setup().actions.start({ kind: 'stored', file: stored }, options)
    await waitFor(() => expect(jobsNow()[0].run).toEqual(finished))
    expect(jobsNow()[0].following).toBe(false)
  })

  it('uploads first, showing progress, then starts the run', async () => {
    const create = post(() => ok(running))
    vi.spyOn(uploads, 'uploadPdf').mockImplementation(async (_file, init) => {
      init?.onProgress?.({ loaded: 5, total: 10 })
      expect(jobsNow()[0].upload).toEqual({ loaded: 5, total: 10 })
      return makeFile({ id: 'new-id' })
    })
    const { actions } = setup()
    actions.start({ kind: 'upload', file: new File(['0123456789'], 'new.pdf') }, options)
    await waitFor(() => expect(jobsNow()[0].run).toEqual(running))
    expect(create.mock.calls[0][1]).toMatchObject({ params: { path: { file_id: 'new-id' } } })
  })

  it('shows why a run could not start, and whether the fix is in the settings', async () => {
    post(() => failed('llm_settings_required'))
    setup().actions.start({ kind: 'stored', file: stored }, options)
    await waitFor(() => expect(jobsNow()[0].failure).toMatchObject({ needsSettings: true }))

    post(() => failed('file_not_found', 404))
    setup().actions.start({ kind: 'stored', file: stored }, options)
    await waitFor(() => expect(jobsNow()[1].failure).toMatchObject({ needsSettings: false }))
  })

  it('takes the toast away when the upload is canceled, and stops it', async () => {
    let signal!: AbortSignal
    vi.spyOn(uploads, 'uploadPdf').mockImplementation(
      (_file, init) =>
        new Promise((_resolve, reject) => {
          signal = init!.signal!
          signal.addEventListener('abort', () => reject(new DOMException('canceled', 'AbortError')))
        }),
    )
    const { actions } = setup()
    actions.start({ kind: 'upload', file: new File(['x'], 'a.pdf') }, options)
    await waitFor(() => expect(signal).toBeDefined())
    await act(() => actions.cancel(jobsNow()[0]))
    await waitFor(() => expect(jobsNow()).toHaveLength(0))
    expect(signal.aborted).toBe(true)
  })

  it('fails the toast when the upload fails', async () => {
    vi.spyOn(uploads, 'uploadPdf').mockRejectedValue(problem('file_too_large', 413))
    setup().actions.start({ kind: 'upload', file: new File(['x'], 'a.pdf') }, options)
    await waitFor(() => expect(jobsNow()[0].failure).not.toBeNull())
  })
})

describe('rerun', () => {
  it('replaces the old toast of the run, with its options or with the saved models', async () => {
    const create = post(() => ok(running))
    const run = makeRun({ options: { ...options, llm: { credential_id: 'c' } as never } })
    useJobs.getState().add({ fileName: 'book.pdf', fileId: 'file-1', source: null, options: null, run })
    const { actions } = setup()
    await act(() => actions.rerun(stored, run))
    expect(create.mock.calls[0][1]).toMatchObject({ body: run.options })
    expect(jobsNow()).toHaveLength(1)
    expect(jobsNow()[0].run).toEqual(running)

    await act(() => actions.rerun(stored, run, true))
    expect(create.mock.calls[1][1]).toMatchObject({ body: { ...run.options, llm: null } })
    expect(jobsNow()).toHaveLength(1)
  })
})

describe('rerun without an old toast', () => {
  it('just starts the run', async () => {
    post(() => ok(running))
    const { actions } = setup()
    await act(() => actions.rerun(stored, finished))
    expect(jobsNow()).toHaveLength(1)
  })
})

describe('retry', () => {
  const retryJob = (changes: Parameters<typeof makeJob>[0]) => {
    const id = useJobs.getState().add({ fileName: 'book.pdf', fileId: null, source: null, options: null })
    useJobs.setState((state) => ({
      jobs: state.jobs.map((job) => (job.id === id ? makeJob({ ...changes, id }) : job)),
    }))
    return jobsNow().at(-1) as Job
  }

  it('creates the run again for a stored file, with the options of the job', async () => {
    const create = post(() => ok(running))
    const { actions } = setup()
    actions.retry(retryJob({ options, fileId: 'file-1', failure: { message: 'x', needsSettings: false } }))
    await waitFor(() => expect(jobsNow()[0].run).toEqual(running))
    expect(create.mock.calls[0][1]).toMatchObject({ body: options })
    expect(jobsNow()[0].failure).toBeNull()
  })

  it('uses the options of the run, with the saved models, when the job has none', async () => {
    const create = post(() => ok(running))
    const { actions } = setup()
    const run = makeRun({ options: { ...options, llm: { credential_id: 'c' } as never } })
    actions.retry(retryJob({ run, fileId: 'file-1' }))
    await waitFor(() => expect(create).toHaveBeenCalled())
    expect(create.mock.calls[0][1]).toMatchObject({ body: { ...options, llm: null } })
  })

  it('uploads the file again when it never reached the server', async () => {
    post(() => ok(running))
    vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(makeFile({ id: 'up' }))
    const { actions } = setup()
    actions.retry(retryJob({ options, fileId: null, source: { kind: 'upload', file: new File(['x'], 'a.pdf') } }))
    await waitFor(() => expect(jobsNow()[0].run).toEqual(running))
  })

  it('does nothing without options, or without a file to send', () => {
    const create = post(() => ok(running))
    const upload = vi.spyOn(uploads, 'uploadPdf')
    const { actions } = setup()
    actions.retry(retryJob({}))
    actions.retry(retryJob({ options, fileId: null, source: { kind: 'stored', file: stored } }))
    actions.retry(retryJob({ options, fileId: null, source: null }))
    expect(create).not.toHaveBeenCalled()
    expect(upload).not.toHaveBeenCalled()
  })
})

describe('cancel', () => {
  const tracked = (run: Run | null) => {
    useJobs.getState().add({ fileName: 'book.pdf', fileId: 'file-1', source: null, options: null, run })
    return jobsNow().at(-1) as Job
  }

  it('does nothing for a job without a run', async () => {
    const create = post(() => ok(running))
    const { actions } = setup()
    await act(() => actions.cancel(tracked(null)))
    expect(create).not.toHaveBeenCalled()
  })

  it('cancels the run and shows its new state', async () => {
    const canceled = makeRun({ status: 'canceled' })
    const request = post(() => ok(canceled))
    const { actions } = setup()
    await act(() => actions.cancel(tracked(running)))
    expect(request).toHaveBeenCalledWith('/runs/{run_id}/cancel', { params: { path: { run_id: 'run-1' } } })
    expect(jobsNow()[0].run).toEqual(canceled)
  })

  it('leaves it to the stream when the run had finished already', async () => {
    post(() => failed('run_finished', 409))
    const { actions } = setup()
    await act(() => actions.cancel(tracked(running)))
    expect(jobsNow()[0].notice).toBeNull()
  })

  it('tells the user when it could not cancel', async () => {
    post(() => failed('internal_error', 500))
    const { actions } = setup()
    await act(() => actions.cancel(tracked(running)))
    expect(jobsNow()[0].notice).toBe(JOB_LABELS.cancelFailed)
    post(() => Promise.reject(new TypeError('offline')))
    await act(() => actions.cancel(tracked(running)))
    expect(jobsNow()[1].notice).toBe(JOB_LABELS.cancelFailed)
  })
})

describe('download', () => {
  const tracked = (run: Run | null) => {
    useJobs.getState().add({ fileName: 'book.pdf', fileId: 'file-1', source: null, options: null, run })
    return jobsNow().at(-1) as Job
  }

  it('does nothing for a job without a run', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf')
    const { actions } = setup()
    await act(() => actions.download(tracked(null)))
    expect(download).not.toHaveBeenCalled()
  })

  it('downloads the translation under a readable name', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    const { actions } = setup()
    await act(() => actions.download(tracked(finished)))
    expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'book (EN).pdf')
    expect(jobsNow()[0].notice).toBeNull()
  })

  it('says why the download failed', async () => {
    vi.spyOn(downloads, 'downloadPdf').mockRejectedValue(new TypeError('offline'))
    const { actions } = setup()
    await act(() => actions.download(tracked(finished)))
    expect(jobsNow()[0].notice).toContain(JOB_LABELS.downloadFailed)
  })
})

describe('render', () => {
  const file = makeFile()

  it('follows a new toast for a run that had none', async () => {
    const rendering = makeRun({ status: 'completed', rendering: true })
    const request = post(() => ok(rendering))
    const { actions, invalidate } = setup()
    let result!: Run
    await act(async () => {
      result = await actions.render(file, finished, [1, 2])
    })
    expect(result).toEqual(rendering)
    expect(request).toHaveBeenCalledWith('/runs/{run_id}/render', {
      params: { path: { run_id: 'run-1' } },
      body: { pages: [1, 2] },
    })
    expect(jobsNow()).toHaveLength(1)
    expect(jobsNow()[0]).toMatchObject({ following: true, run: rendering, source: { kind: 'stored', file } })
    expect(invalidate).toHaveBeenCalledTimes(2)
  })

  it('moves the toast of the run when it has one', async () => {
    const rendering = makeRun({ status: 'completed', rendering: true })
    post(() => ok(rendering))
    useJobs.getState().add({ fileName: 'book.pdf', fileId: 'file-1', source: null, options: null, run: finished })
    const { actions } = setup()
    await act(() => actions.render(file, finished, null))
    expect(jobsNow()).toHaveLength(1)
    expect(jobsNow()[0].run).toEqual(rendering)
  })

  it('throws when the API refuses', async () => {
    post(() => failed('run_not_completed', 409))
    await expect(setup().actions.render(file, finished, null)).rejects.toBeInstanceOf(ApiError)
  })
})
it('stops submitting queued files if the session changes', async () => {
  localStorage.clear()
  const create = post(() => {
    localStorage.setItem('translafolio.session', JSON.stringify({ expiresAt: '2099-01-01' }))
    return ok(running)
  })
  const { actions } = setup()
  const entry = { source: { kind: 'stored' as const, file: stored }, options }
  await actions.startBatch([entry, entry])
  expect(create).toHaveBeenCalledOnce()
  localStorage.clear()
})
it('stops the waiting files without canceling a submitted run', async () => {
  const create = post(() => {
    useJobs.getState().stopPending()
    return ok(running)
  })
  const { actions } = setup()
  const entry = { source: { kind: 'stored' as const, file: stored }, options }
  await actions.startBatch([entry, entry])
  expect(create).toHaveBeenCalledOnce()
  expect(jobsNow()[0].run).toMatchObject({ id: running.id })
})
it('waits for API capacity and reuses the already uploaded file', async () => {
  const { actions } = setup()
  const upload = vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(makeFile())
  const create = spyApi('POST').mockReturnValueOnce(failed('too_many_active_runs', 429)).mockReturnValue(ok(running))
  vi.useFakeTimers()
  try {
    const work = actions.startBatch([{ source: { kind: 'upload', file: new File(['x'], 'a.pdf') }, options }])
    await vi.advanceTimersByTimeAsync(5000)
    expect(jobsNow()[0].notice).toContain('Waiting')
    expect(create).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(5000)
    await work
    expect(create).toHaveBeenCalledTimes(2)
    expect(upload).toHaveBeenCalledOnce()
    expect(jobsNow()[0].run).toMatchObject({ id: running.id })
  } finally {
    vi.useRealTimers()
  }
})
it('can stop while waiting for capacity and leaves other errors for manual retry', async () => {
  const { actions } = setup()
  const entry = { source: { kind: 'stored' as const, file: stored }, options }
  const create = spyApi('POST')
    .mockReturnValueOnce(failed('bad_request'))
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue({
      response: new Response(null, { status: 429, headers: { 'Retry-After': '15' } }),
      error: { code: 'too_many_active_runs', status: 429, title: 'limit' },
    })
  vi.useFakeTimers()
  try {
    const work = actions.startBatch([entry, entry, entry])
    await vi.advanceTimersByTimeAsync(11000)
    useJobs.getState().stopPending()
    await vi.advanceTimersByTimeAsync(4000)
    await work
    expect(create).toHaveBeenCalledTimes(3)
    expect(jobsNow()).toHaveLength(2)
    expect(jobsNow().every((job) => job.failure)).toBe(true)
  } finally {
    vi.useRealTimers()
  }
})
it('does not start a run after the queue stops during upload', async () => {
  const { actions } = setup()
  vi.spyOn(uploads, 'uploadPdf').mockImplementation(async () => {
    useJobs.getState().stopPending()
    return makeFile()
  })
  const create = post(() => ok(running))
  await actions.startBatch([{ source: { kind: 'upload', file: new File(['x'], 'a.pdf') }, options }])
  expect(create).not.toHaveBeenCalled()
  expect(jobsNow()).toHaveLength(0)
})
