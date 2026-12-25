import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNearViewport } from '@/shared/hooks/useNearViewport'

/** An observer a test fires by hand. */
class FakeObserver {
  static instances: FakeObserver[] = []
  observed: Element[] = []
  disconnected = false
  readonly callback: (entries: unknown[]) => void
  readonly options?: unknown
  constructor(callback: (entries: unknown[]) => void, options?: unknown) {
    this.callback = callback
    this.options = options
    FakeObserver.instances.push(this)
  }
  observe(element: Element) {
    this.observed.push(element)
  }
  disconnect() {
    this.disconnected = true
  }
}

const lastObserver = () => FakeObserver.instances.at(-1) as FakeObserver

beforeEach(() => {
  FakeObserver.instances = []
  vi.stubGlobal('ResizeObserver', FakeObserver)
  vi.stubGlobal('IntersectionObserver', FakeObserver)
})

afterEach(() => vi.unstubAllGlobals())

const refTo = (element: Element | null) => ({ current: element })

describe('useNearViewport', () => {
  it('follows whether the element is near, with a margin', () => {
    const element = document.createElement('div')
    const { result, unmount } = renderHook(() => useNearViewport(refTo(element), '10px'))
    expect(lastObserver().options).toEqual({ rootMargin: '10px' })
    act(() => lastObserver().callback([{ isIntersecting: true }]))
    expect(result.current).toBe(true)
    act(() => lastObserver().callback([{ isIntersecting: false }]))
    expect(result.current).toBe(false)
    act(() => lastObserver().callback([]))
    expect(result.current).toBe(false)
    unmount()
    expect(lastObserver().disconnected).toBe(true)
  })

  it('has a default margin, and does nothing without an element', () => {
    renderHook(() => useNearViewport(refTo(document.createElement('div'))))
    expect(lastObserver().options).toEqual({ rootMargin: '600px' })
    FakeObserver.instances = []
    renderHook(() => useNearViewport(refTo(null)))
    expect(FakeObserver.instances).toHaveLength(0)
  })
})
