import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useElementWidth } from '@/shared/hooks/useElementWidth'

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

describe('useElementWidth', () => {
  it('follows the width of the element, rounded down', () => {
    const element = document.createElement('div')
    const { result, unmount } = renderHook(() => useElementWidth(refTo(element)))
    expect(result.current).toBe(0)
    act(() => lastObserver().callback([{ contentRect: { width: 100.9 } }]))
    expect(result.current).toBe(100)
    act(() => lastObserver().callback([]))
    expect(result.current).toBe(100)
    unmount()
    expect(lastObserver().disconnected).toBe(true)
  })

  it('does nothing without an element', () => {
    renderHook(() => useElementWidth(refTo(null)))
    expect(FakeObserver.instances).toHaveLength(0)
  })
})
