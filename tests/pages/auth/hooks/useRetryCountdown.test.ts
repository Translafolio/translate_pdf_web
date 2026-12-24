import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRetryCountdown } from '@/pages/auth/hooks/useRetryCountdown'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useRetryCountdown', () => {
  it('has nothing left until it is started', () => {
    const { result } = renderHook(() => useRetryCountdown())
    expect(result.current.secondsLeft).toBe(0)
  })

  it('counts down each second until the time is up', () => {
    const { result } = renderHook(() => useRetryCountdown())
    act(() => result.current.start(3))
    expect(result.current.secondsLeft).toBe(3)
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.secondsLeft).toBe(2)
    act(() => vi.advanceTimersByTime(2000))
    expect(result.current.secondsLeft).toBe(0)
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.secondsLeft).toBe(0)
  })

  it('stops its timer when it is gone', () => {
    const clear = vi.spyOn(window, 'clearInterval')
    const { result, unmount } = renderHook(() => useRetryCountdown())
    act(() => result.current.start(5))
    unmount()
    expect(clear).toHaveBeenCalled()
  })
})
