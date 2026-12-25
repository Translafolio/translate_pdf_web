import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiFailed, apiOk } from '@support/queryWrapper'
import { makeRun } from '@support/factories'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useCancelRun } from '@/shared/hooks/useCancelRun'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useCancelRun', () => {
  it('cancels a run and tells the caller', async () => {
    const post = spy('POST', apiOk(undefined))
    const onCanceled = vi.fn()
    const { result } = renderHook(() => useCancelRun(onCanceled))
    await act(() => result.current.cancel(makeRun({ id: 'r1' })))
    expect(post).toHaveBeenCalledWith('/runs/{run_id}/cancel', { params: { path: { run_id: 'r1' } } })
    expect(onCanceled).toHaveBeenCalled()
    expect(result.current.error).toBeNull()
  })

  it('keeps why it could not, until the next try', async () => {
    const post = spy('POST', apiFailed(500))
    const onCanceled = vi.fn()
    const { result } = renderHook(() => useCancelRun(onCanceled))
    await act(() => result.current.cancel(makeRun()))
    expect(result.current.error).toContain("Couldn't cancel")
    expect(onCanceled).not.toHaveBeenCalled()

    post.mockReturnValue(apiOk(undefined) as never)
    await act(() => result.current.cancel(makeRun()))
    expect(result.current.error).toBeNull()
  })
})
