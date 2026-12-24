import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { completedRun, runningRun } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { useRunHistory } from '@/pages/activity/hooks/useRunHistory'
import { useJobs } from '@/shared/stores/useJobs'

const page = (items: ReturnType<typeof completedRun>[], next: string | null = null) => ({ items, next_cursor: next })
const readRuns = (get: ReturnType<typeof spyApi>) => get.mock.calls.filter(([path]) => path === '/runs')

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-06-10T12:00:00Z') })
  useJobs.getState().reset()
})
afterEach(() => vi.useRealTimers())

describe('useRunHistory', () => {
  it('reads the runs of the last 30 days, newest first', async () => {
    spyApi('GET').mockReturnValue(apiOk(page([completedRun({ id: 'older', created_at: '2026-06-01T09:00:00Z' }), completedRun()])))
    const { result } = renderHook(() => useRunHistory(), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.isPending).toBe(true)
    await waitFor(() => expect(result.current.runs?.map((run) => run.id)).toEqual(['run-done', 'older']))
    expect(result.current.complete).toBe(true)
  })

  it('stops reading at runs older than the period', async () => {
    const old = completedRun({ id: 'run-old', created_at: '2026-01-01T09:00:00Z' })
    const get = spyApi('GET').mockReturnValue(apiOk(page([completedRun(), old], 'more')))
    const { result } = renderHook(() => useRunHistory(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.runs).toHaveLength(1))
    expect(readRuns(get)).toHaveLength(1)
    expect(result.current.complete).toBe(true)
  })

  it('pages through the history, and says when it stopped short', async () => {
    let served = 0
    const get = spyApi('GET').mockImplementation(() => apiOk(page([completedRun({ id: `run-${++served}` })], 'more')))
    const { result } = renderHook(() => useRunHistory(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.runs).toHaveLength(10))
    expect(readRuns(get)).toHaveLength(10)
    expect(result.current.complete).toBe(false)
  })

  it('lays this tab’s live runs over the history, and adds those it has not fetched', async () => {
    spyApi('GET').mockReturnValue(apiOk(page([runningRun({ status: 'queued', started_at: null })])))
    const { result } = renderHook(() => useRunHistory(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.runs).toHaveLength(1))
    act(() => {
      const jobs = useJobs.getState()
      jobs.add({ fileName: 'waiting.pdf', fileId: null, source: null, options: null })
      jobs.setRun(jobs.add({ fileName: 'live.pdf', fileId: 'file-live', source: null, options: null }), runningRun())
      jobs.setRun(jobs.add({ fileName: 'done.pdf', fileId: 'file-done', source: null, options: null }), completedRun())
    })
    expect(result.current.runs?.map((run) => [run.id, run.status])).toEqual([
      ['run-live', 'running'],
      ['run-done', 'completed'],
    ])
  })

  it('refreshes every ten seconds while a run is active, and not otherwise', async () => {
    const get = spyApi('GET').mockReturnValue(apiOk(page([runningRun()])))
    const { result } = renderHook(() => useRunHistory(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.runs).toHaveLength(1))
    await act(() => vi.advanceTimersByTimeAsync(10_500))
    await waitFor(() => expect(readRuns(get).length).toBeGreaterThan(1))

    get.mockReturnValue(apiOk(page([completedRun()])))
    act(() => result.current.refetch())
    await waitFor(() => expect(result.current.runs?.[0].status).toBe('completed'))
    const settled = readRuns(get).length
    await act(() => vi.advanceTimersByTimeAsync(30_000))
    expect(readRuns(get)).toHaveLength(settled)
  })
})
