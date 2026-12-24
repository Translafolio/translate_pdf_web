import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useVisiblePage } from '@/pages/workspace/hooks/useVisiblePage'

class FakeIntersectionObserver {
  static all: FakeIntersectionObserver[] = []
  callback: IntersectionObserverCallback
  options: IntersectionObserverInit
  targets: Element[] = []
  disconnected = false
  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
    this.callback = callback
    this.options = options
    FakeIntersectionObserver.all.push(this)
  }
  observe(target: Element) {
    this.targets.push(target)
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
  takeRecords() {
    return []
  }
}

const rows = (...pages: number[]) => {
  const container = document.createElement('div')
  const elements = pages.map((page) => {
    const row = container.appendChild(document.createElement('div'))
    row.dataset.page = String(page)
    return row
  })
  return { container, elements }
}
const entry = (target: Element, isIntersecting: boolean, height = 0) => ({ target, isIntersecting, intersectionRect: { height } }) as unknown as IntersectionObserverEntry
const observer = () => FakeIntersectionObserver.all.at(-1) as FakeIntersectionObserver
const report = (...entries: IntersectionObserverEntry[]) => observer().callback(entries, observer() as unknown as IntersectionObserver)

beforeEach(() => {
  FakeIntersectionObserver.all = []
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})
afterEach(() => vi.unstubAllGlobals())

describe('useVisiblePage', () => {
  it('watches each page row, in the scroll area, at several thresholds', () => {
    const { container, elements } = rows(1, 2, 3)
    renderHook(() => useVisiblePage({ current: container }, '1,2,3', vi.fn()))
    expect(observer().targets).toEqual(elements)
    expect(observer().options.root).toBe(container)
    expect(observer().options.threshold).toEqual([0, 0.1, 0.25, 0.5, 0.75, 1])
  })

  it('does not watch what is not a page row', () => {
    const { container } = rows(1)
    container.appendChild(document.createElement('div'))
    renderHook(() => useVisiblePage({ current: container }, '1', vi.fn()))
    expect(observer().targets).toHaveLength(1)
  })

  it('reports the page that fills most of the area', () => {
    const { container, elements } = rows(1, 2)
    const onPage = vi.fn()
    renderHook(() => useVisiblePage({ current: container }, '1,2', onPage))
    report(entry(elements[0]!, true, 100), entry(elements[1]!, true, 300))
    expect(onPage).toHaveBeenLastCalledWith(2)
  })

  it('reports the earlier page when two fill the same', () => {
    const { container, elements } = rows(1, 2, 3)
    const onPage = vi.fn()
    renderHook(() => useVisiblePage({ current: container }, '1,2,3', onPage))
    report(entry(elements[2]!, true, 200), entry(elements[0]!, true, 200))
    expect(onPage).toHaveBeenLastCalledWith(1)
  })

  it('keeps the first of equal pages that came in order', () => {
    const { container, elements } = rows(1, 2)
    const onPage = vi.fn()
    renderHook(() => useVisiblePage({ current: container }, '1,2', onPage))
    report(entry(elements[0]!, true, 200), entry(elements[1]!, true, 200))
    expect(onPage).toHaveBeenLastCalledWith(1)
  })

  it('forgets a page that left the area, and remembers the others between reports', () => {
    const { container, elements } = rows(1, 2)
    const onPage = vi.fn()
    renderHook(() => useVisiblePage({ current: container }, '1,2', onPage))
    report(entry(elements[0]!, true, 300), entry(elements[1]!, true, 100))
    expect(onPage).toHaveBeenLastCalledWith(1)
    report(entry(elements[0]!, false))
    expect(onPage).toHaveBeenLastCalledWith(2)
  })

  it('reports nothing while no page shows', () => {
    const { container, elements } = rows(1)
    const onPage = vi.fn()
    renderHook(() => useVisiblePage({ current: container }, '1', onPage))
    report(entry(elements[0]!, false))
    report(entry(elements[0]!, true, 0))
    expect(onPage).not.toHaveBeenCalled()
  })

  it('reports to the latest function', () => {
    const { container, elements } = rows(1)
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(({ onPage }) => useVisiblePage({ current: container }, '1', onPage), { initialProps: { onPage: first } })
    rerender({ onPage: second })
    report(entry(elements[0]!, true, 10))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(1)
  })

  it('watches the new rows when they change', () => {
    const { container } = rows(1)
    const { rerender } = renderHook(({ ids }) => useVisiblePage({ current: container }, ids, vi.fn()), { initialProps: { ids: '1' } })
    const first = observer()
    const row = container.appendChild(document.createElement('div'))
    row.dataset.page = '2'
    rerender({ ids: '1,2' })
    expect(first.disconnected).toBe(true)
    expect(observer()).not.toBe(first)
    expect(observer().targets).toContain(row)
  })

  it('stops watching when it is no longer used', () => {
    const { container } = rows(1)
    const { unmount } = renderHook(() => useVisiblePage({ current: container }, '1', vi.fn()))
    unmount()
    expect(observer().disconnected).toBe(true)
  })
})
