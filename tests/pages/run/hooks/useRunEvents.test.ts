import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRunEvents } from '@/pages/run/hooks/useRunEvents'
import type { RunEvent } from '@/shared/models/api'
import { makeEvent } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import type { ApiInit } from '@support/queryWrapper'
import { createQueryWrapper } from '@support/queryWrapper'

const event = (sequence: number, type: RunEvent['type'] = 'page_completed') => makeEvent({ type, sequence }) as RunEvent
const callsOf = (get: ReturnType<typeof mockGet>) => get.mock.calls.filter(([path]) => path === '/runs/{run_id}/events')

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
afterEach(() => vi.useRealTimers())

describe('useRunEvents', () => {
  it('reads the events of a run, from the start', async () => {
    const get = mockGet({ '/runs/{run_id}/events': [event(1, 'run_queued'), event(2, 'run_completed')] })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRunEvents('run-1', false), { wrapper })
    await waitFor(() => expect(result.current.data).toHaveLength(2))
    expect(callsOf(get)[0][1]).toMatchObject({ params: { path: { run_id: 'run-1' }, query: { after: 0, limit: 200 } } })
  })

  it('reads a long history page by page, asking only for events after the last known', async () => {
    const many = Array.from({ length: 200 }, (_, index) => event(index + 1))
    const get = mockGet({
      '/runs/{run_id}/events': (init: ApiInit) => (init.params.query.after === 0 ? many : [event(201, 'run_completed')]),
    })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRunEvents('run-1', false), { wrapper })
    await waitFor(() => expect(result.current.data).toHaveLength(201))
    expect(callsOf(get).map(([, init]) => init.params.query.after)).toEqual([0, 200])
  })

  it('keeps asking while the run is active, only for what is new', async () => {
    const get = mockGet({
      '/runs/{run_id}/events': (init: ApiInit) => (init.params.query.after === 0 ? [event(1, 'run_started')] : []),
    })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRunEvents('run-1', true), { wrapper })
    await waitFor(() => expect(result.current.data).toHaveLength(1))
    await act(() => vi.advanceTimersByTimeAsync(3_500))
    await waitFor(() => expect(callsOf(get).length).toBeGreaterThan(1))
    expect(callsOf(get)[1][1].params.query.after).toBe(1)
    expect(result.current.data).toHaveLength(1)
  })

  it('stops asking once the run is over and its history ends with an end event', async () => {
    const get = mockGet({ '/runs/{run_id}/events': [event(1, 'run_queued'), event(2, 'run_completed')] })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRunEvents('run-1', false), { wrapper })
    await waitFor(() => expect(result.current.data).toHaveLength(2))
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(callsOf(get)).toHaveLength(1)
  })

  it('keeps asking when the run is over but its history has not caught up', async () => {
    const get = mockGet({ '/runs/{run_id}/events': [event(1, 'run_queued')] })
    const { wrapper } = createQueryWrapper()
    renderHook(() => useRunEvents('run-1', false), { wrapper })
    await waitFor(() => expect(callsOf(get)).toHaveLength(1))
    await act(() => vi.advanceTimersByTimeAsync(3_500))
    await waitFor(() => expect(callsOf(get).length).toBeGreaterThan(1))
  })

  it('stops asking after a failure', async () => {
    const get = mockGet({ '/runs/{run_id}/events': new Failure(500) })
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useRunEvents('run-1', true), { wrapper })
    await waitFor(() => expect(result.current.isError).toBe(true))
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(callsOf(get)).toHaveLength(1)
  })
})
