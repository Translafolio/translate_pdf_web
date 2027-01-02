import { act, renderHook, waitFor } from '@testing-library/react'
import type { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import {
  useFileRuns,
  useLiveFileRuns,
  useLiveRun,
  useRecentRuns,
  useRecentRunsQuery,
  useRun,
} from '@/shared/hooks/useRuns'

const runPage = (items: Run[], next: string | null = null) => apiOk({ items, next_cursor: next })

const spyGet = (result: Promise<unknown>) => spyApi('GET').mockReturnValue(result)

const queued = makeRun({ id: 'q', created_at: '2026-06-01T10:00:00Z' })

const done = makeRun({ id: 'd', status: 'completed', created_at: '2026-06-02T10:00:00Z' })

const track = (run: Run) =>
  useJobs.getState().add({ fileName: 'a.pdf', fileId: run.file_id, source: null, options: null, run })

const refetchIntervalOf = (queryClient: QueryClient, key: readonly unknown[]) => {
  const { refetchInterval } = queryClient.getQueryCache().find({ queryKey: key })!.options as unknown as {
    refetchInterval: (query: unknown) => unknown
  }
  return (data: unknown) => refetchInterval({ state: { data } })
}

beforeEach(() => useJobs.getState().reset())

describe('useRecentRunsQuery', () => {
  it('reads the newest runs, and says whether older ones exist', async () => {
    const get = spyGet(runPage([done], 'next'))
    const { queryClient, wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRecentRunsQuery(), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual({ runs: [done], complete: false }))
    expect(get.mock.calls[0][1]).toMatchObject({ params: { query: { limit: 100 } } })

    const interval = refetchIntervalOf(queryClient, queryKeys.recentRuns)
    expect(interval({ runs: [queued] })).toBe(10_000)
    expect(interval({ runs: [done] })).toBe(false)
    expect(interval(undefined)).toBe(false)
  })

  it('is complete when no cursor is left', async () => {
    spyGet(runPage([]))
    const { result } = renderHook(() => useRecentRunsQuery(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data?.complete).toBe(true))
  })
})

describe('useRecentRuns', () => {
  it('lays the live runs of this tab over the fetched ones, newest first', async () => {
    spyGet(runPage([queued, done]))
    const liveQueued = makeRun({ id: 'q', status: 'running', created_at: queued.created_at })
    const local = makeRun({ id: 'local', created_at: '2026-06-03T10:00:00Z' })
    track(liveQueued)
    track(local)
    useJobs.getState().add({ fileName: 'b.pdf', fileId: null, source: null, options: null })
    const { result } = renderHook(() => useRecentRuns(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.isPending).toBe(false))
    expect(result.current.runs.map((r) => r.id)).toEqual(['local', 'd', 'q'])
    expect(result.current.runs[2].status).toBe('running')
    expect(result.current.complete).toBe(true)
    expect(result.current.error).toBeNull()
  })

  it('gives nothing before the first answer, and can fetch again', async () => {
    const get = spyGet(runPage([]))
    const { result } = renderHook(() => useRecentRuns(), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.runs).toEqual([])
    expect(result.current.complete).toBe(false)
    await waitFor(() => expect(result.current.isPending).toBe(false))
    act(() => result.current.refetch())
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  })
})

describe('useLiveRun', () => {
  const file = makeFile()
  it('is the listed run when this tab follows none', () => {
    const { result } = renderHook(() => useLiveRun({ ...file, latest_run: done }))
    expect(result.current).toBe(done)
    track(makeRun({ id: 'other', file_id: 'other-file' }))
    const other = renderHook(() => useLiveRun({ ...file, latest_run: null }))
    expect(other.result.current).toBeNull()
  })

  it('is the newest run this tab follows when the file lists none or an older one', () => {
    const older = makeRun({ id: 'old', created_at: '2026-05-01T10:00:00Z' })
    const newer = makeRun({ id: 'new', created_at: '2026-06-05T10:00:00Z' })
    track(older)
    track(newer)
    expect(renderHook(() => useLiveRun({ ...file, latest_run: null })).result.current?.id).toBe('new')
    expect(renderHook(() => useLiveRun({ ...file, latest_run: older })).result.current?.id).toBe('new')
  })

  it('is the listed run when it is newer than the one followed', () => {
    track(makeRun({ id: 'old', created_at: '2026-05-01T10:00:00Z' }))
    const listed = makeRun({ id: 'listed', created_at: '2026-06-09T10:00:00Z' })
    expect(renderHook(() => useLiveRun({ ...file, latest_run: listed })).result.current).toBe(listed)
  })
})

describe('useRun', () => {
  const usage = (calls: number) =>
    [{ calls, prompt_tokens: 1, completion_tokens: 1, unreported_calls: 0 }] as Run['token_usage']

  it('reads one run, refreshing while it is not settled', async () => {
    const get = spyGet(apiOk(done))
    const { queryClient, wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRun('d'), { wrapper })
    await waitFor(() => expect(result.current.run).toEqual(done))
    expect(get.mock.calls[0][1]).toMatchObject({ params: { path: { run_id: 'd' } } })
    const interval = refetchIntervalOf(queryClient, queryKeys.run('d'))
    expect(interval(queued)).toBe(10_000)
    expect(interval(done)).toBe(false)
    expect(interval(undefined)).toBe(false)
  })

  it('has no run before it arrives', () => {
    spyGet(new Promise(() => undefined))
    const { result } = renderHook(() => useRun('d'), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.run).toBeNull()
  })

  it('shows the live run, with the fetched token counts when they are further along', async () => {
    spyGet(apiOk({ ...queued, token_usage: usage(5) }))
    track({ ...queued, status: 'running', token_usage: usage(1) })
    const { result } = renderHook(() => useRun('q'), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.run).toMatchObject({ status: 'running', token_usage: usage(1) })
    await waitFor(() => expect(result.current.run?.token_usage).toEqual(usage(5)))
    expect(result.current.run?.status).toBe('running')
  })

  it('keeps the live counts when the fetched ones are not ahead', async () => {
    spyGet(apiOk({ ...queued, token_usage: usage(1) }))
    track({ ...queued, status: 'running', token_usage: usage(1) })
    const { result } = renderHook(() => useRun('q'), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.run?.token_usage).toEqual(usage(1))
  })
})

describe('file runs', () => {
  it('lists the runs of a file, refreshing while one is not settled', async () => {
    const get = spyGet(runPage([queued]))
    const { queryClient, wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFileRuns('file-1'), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual([queued]))
    expect(get.mock.calls[0][1]).toMatchObject({ params: { query: { file_id: 'file-1', limit: 50 } } })
    const interval = refetchIntervalOf(queryClient, queryKeys.fileRuns('file-1'))
    expect(interval([queued])).toBe(10_000)
    expect(interval([done])).toBe(false)
    expect(interval(undefined)).toBe(false)
  })

  it("lays this tab's live runs of the file over the list, and leaves out other files", async () => {
    spyGet(runPage([queued, done]))
    track({ ...queued, status: 'running' })
    track(makeRun({ id: 'fresh', created_at: '2026-06-09T10:00:00Z' }))
    track(makeRun({ id: 'elsewhere', file_id: 'other-file' }))
    useJobs.getState().add({ fileName: 'b.pdf', fileId: null, source: null, options: null })
    const { result } = renderHook(() => useLiveFileRuns('file-1'), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.runs).toBeUndefined()
    await waitFor(() => expect(result.current.runs?.map((r) => r.id)).toEqual(['fresh', 'd', 'q']))
    expect(result.current.runs?.[2].status).toBe('running')
  })
})

it('reads versions beyond the first cursor', async () => {
  const get = spyApi('GET')
    .mockReturnValueOnce(runPage([queued], 'next'))
    .mockReturnValue(runPage([done]))
  const { wrapper } = createQueryWrapper()
  const { result } = renderHook(() => useFileRuns('file-1'), { wrapper })
  await waitFor(() => expect(result.current.data).toEqual([queued, done]))
  expect(get.mock.calls[1][1].params.query.cursor).toBe('next')
})
