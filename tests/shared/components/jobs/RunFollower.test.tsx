import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { createQueryWrapper } from '@support/queryWrapper'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import type { Job } from '@/shared/models/jobs'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import * as followRunModule from '@/shared/utils/runs/followRun'
import RunFollower from '@/shared/components/jobs/RunFollower'

// Added to the store, then read back, so the toasts act on real jobs.
const addJob = (changes: Partial<Job> & { run?: Run | null } = {}) => {
  const { run, fileName, fileId, options, source } = { run: null, fileName: 'book.pdf', fileId: 'file-1', options: null, source: null, ...changes }
  const id = useJobs.getState().add({ fileName, fileId, source, options, run })
  useJobs.setState((state) => ({
    jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...changes, id, run } : job)),
  }))
  return useJobs.getState().jobs.find((job) => job.id === id) as Job
}

beforeEach(() => useJobs.getState().reset())

afterEach(() => vi.useRealTimers())

describe('RunFollower', () => {
  const follow = () => {
    let options!: Parameters<typeof followRunModule.followRun>[0]
    const stop = vi.fn()
    vi.spyOn(followRunModule, 'followRun').mockImplementation((given) => {
      options = given
      return stop
    })
    return { options: () => options, stop }
  }

  it('writes what the stream tells into the job, and refreshes the lists when the status changes', () => {
    const run = makeRun({ status: 'queued' })
    const job = addJob({ run })
    const followed = follow()
    const { queryClient, wrapper } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined)
    render(<RunFollower jobId={job.id} run={run} />, { wrapper })
    expect(followed.options().initial).toBe(run)

    act(() => followed.options().onRun({ ...run, status: 'running' }))
    expect(useJobs.getState().jobs[0].run?.status).toBe('running')
    expect(invalidate.mock.calls.map(([filter]) => filter?.queryKey)).toEqual([queryKeys.runs, queryKeys.files, queryKeys.tokenUsage])

    act(() => followed.options().onRun({ ...run, status: 'running', rendering: false }))
    expect(invalidate).toHaveBeenCalledTimes(3)
  })

  it('fails the job when the run is gone, and stops following at the end', () => {
    const run = makeRun({ status: 'running' })
    const job = addJob({ run, following: true })
    const followed = follow()
    const { unmount } = render(<RunFollower jobId={job.id} run={run} />, { wrapper: createQueryWrapper().wrapper })
    act(() => followed.options().onGone())
    expect(useJobs.getState().jobs[0].failure).toEqual({ message: PROBLEM_MESSAGES.not_found, needsSettings: false })
    act(() => followed.options().onEnd())
    expect(useJobs.getState().jobs[0].following).toBe(false)
    unmount()
    expect(followed.stop).toHaveBeenCalled()
  })

  it('treats a job that was dismissed meanwhile as having no earlier state', () => {
    const run = makeRun({ status: 'running' })
    const followed = follow()
    const { queryClient, wrapper } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined)
    render(<RunFollower jobId="gone" run={run} />, { wrapper })
    act(() => followed.options().onRun(run))
    expect(invalidate).toHaveBeenCalledTimes(3)
  })
})
