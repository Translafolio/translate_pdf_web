import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import { useResumeJobs } from '@/shared/hooks/useResumeJobs'

const runPage = (items: Run[], next: string | null = null) => apiOk({ items, next_cursor: next })

const queued = makeRun({ id: 'q', created_at: '2026-06-01T10:00:00Z' })

const done = makeRun({ id: 'd', status: 'completed', created_at: '2026-06-02T10:00:00Z' })

const track = (run: Run) => useJobs.getState().add({ fileName: 'a.pdf', fileId: run.file_id, source: null, options: null, run })

beforeEach(() => useJobs.getState().reset())

describe('useResumeJobs', () => {
  const resume = () => renderHook(() => useResumeJobs(), { wrapper: createQueryWrapper().wrapper })

  it('brings back a toast for each unfinished run, oldest first, once', async () => {
    const newer = makeRun({ id: 'n', file_id: 'f-n', status: 'running', created_at: '2026-06-02T10:00:00Z' })
    const get = spyApi('GET').mockImplementation((path, init) => {
      if (path === '/runs') return runPage([newer, done, queued])
      return apiOk(makeFile({ id: init.params.path.file_id, name: `${init.params.path.file_id}.pdf` }))
    })
    const { rerender } = resume()
    await waitFor(() => expect(useJobs.getState().jobs).toHaveLength(2))
    expect(useJobs.getState().jobs.map((job) => [job.fileName, job.run?.id])).toEqual([
      ['file-1.pdf', 'q'],
      ['f-n.pdf', 'n'],
    ])
    rerender()
    expect(get).toHaveBeenCalledTimes(3)
  })

  it('names a toast by the file id when the file cannot be read, and skips runs already tracked', async () => {
    spyApi('GET').mockImplementation((path) =>
      path === '/runs' ? runPage([queued, makeRun({ id: 'tracked', file_id: 'f-t' })]) : Promise.reject(new Error('gone')))
    track(makeRun({ id: 'tracked', file_id: 'f-t' }))
    resume()
    await waitFor(() => expect(useJobs.getState().jobs).toHaveLength(2))
    expect(useJobs.getState().jobs[1]).toMatchObject({ fileName: 'file-1', fileId: 'file-1' })
  })
})
