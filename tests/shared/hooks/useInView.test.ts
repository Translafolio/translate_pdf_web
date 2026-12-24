import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useInView } from '@/shared/hooks/useInView'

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

describe('useInView', () => {
  it('becomes true once the element nears the viewport, and stays true', () => {
    const element = document.createElement('div')
    const { result } = renderHook(() => useInView(refTo(element)))
    expect(lastObserver().options).toEqual({ rootMargin: '200px' })
    act(() => lastObserver().callback([{ isIntersecting: false }]))
    expect(result.current).toBe(false)
    act(() => lastObserver().callback([{ isIntersecting: false }, { isIntersecting: true }]))
    expect(result.current).toBe(true)
    expect(lastObserver().disconnected).toBe(true)
    const count = FakeObserver.instances.length
    act(() => undefined)
    expect(FakeObserver.instances).toHaveLength(count)
  })

  it('does nothing without an element', () => {
    const { result } = renderHook(() => useInView(refTo(null)))
    expect(result.current).toBe(false)
    expect(FakeObserver.instances).toHaveLength(0)
  })
})
