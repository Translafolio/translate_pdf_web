import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeJob, makeRun } from '@support/factories'
import { JOB_LABELS } from '@/shared/constants/jobLabels'
import type { Job } from '@/shared/models/jobs'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import JobPill from '@/shared/components/jobs/JobPill'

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

describe('JobPill', () => {
  it('shows a ring while it works, and expands when clicked', async () => {
    const job = addJob({ run: makeRun({ status: 'running' }), collapsed: true })
    render(<JobPill job={job} />)
    const pill = screen.getByRole('button', { name: new RegExp(`${JOB_LABELS.expand}: book.pdf`) })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    await userEvent.click(pill)
    expect(useJobs.getState().jobs[0].collapsed).toBe(false)
  })

  it('shows a mark for each ending', () => {
    for (const changes of [
      { run: makeRun({ status: 'completed' }) },
      { failure: { message: 'Broken', needsSettings: false } },
      { run: makeRun({ status: 'canceled' }) },
    ]) {
      const { container, unmount } = render(<JobPill job={makeJob({ ...changes, collapsed: true })} />)
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
      expect(container.querySelector('[data-tone]')).toBeInTheDocument()
      unmount()
    }
  })
})
