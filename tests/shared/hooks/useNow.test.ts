import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useNow } from '@/shared/hooks/useNow'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('useNow', () => {
  it('gives one shared time that moves every 30 seconds, and stops its timer with the last user', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T10:00:00Z'))
    const first = renderHook(() => useNow())
    const second = renderHook(() => useNow())
    const start = first.result.current
    expect(second.result.current).toBe(start)

    act(() => vi.advanceTimersByTime(30_000))
    expect(first.result.current).toBe(start + 30_000)
    expect(second.result.current).toBe(start + 30_000)

    first.unmount()
    expect(vi.getTimerCount()).toBe(1)
    second.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
