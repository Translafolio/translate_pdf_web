import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { JOB_LABELS } from '@/shared/constants/jobLabels'
import type { Job } from '@/shared/models/jobs'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import * as followRunModule from '@/shared/utils/runs/followRun'
import JobsHost from '@/shared/components/jobs/JobsHost'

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

describe('JobsHost', () => {
  it('follows each job whose run is unfinished, and shows the toasts', async () => {
    spyApi('GET').mockReturnValue(apiOk({ items: [], next_cursor: null }))
    const calls: string[] = []
    vi.spyOn(followRunModule, 'followRun').mockImplementation(({ initial }) => {
      calls.push(initial.id)
      return () => undefined
    })
    addJob({ run: makeRun({ id: 'live' }), following: true })
    addJob({ run: makeRun({ id: 'settled', status: 'completed' }), following: false })
    addJob({ run: null, following: true })
    await renderWithRouter(<JobsHost />)
    expect(calls).toEqual(['live'])
    const region = screen.getByRole('region', { name: JOB_LABELS.region })
    expect(within(region).getAllByRole('heading', { level: 3 })).toHaveLength(3)
  })
})
