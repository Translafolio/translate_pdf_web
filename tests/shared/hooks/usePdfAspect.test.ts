import { act, renderHook, waitFor } from '@testing-library/react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePdfAspect } from '@/shared/hooks/usePdfAspect'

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

beforeEach(() => {
  FakeObserver.instances = []
  vi.stubGlobal('ResizeObserver', FakeObserver)
  vi.stubGlobal('IntersectionObserver', FakeObserver)
})

afterEach(() => vi.unstubAllGlobals())

describe('usePdfAspect', () => {
  const documentOf = (getPage: () => Promise<unknown>) => ({ getPage }) as unknown as PDFDocumentProxy
  const page = { getViewport: () => ({ width: 100, height: 150 }) }

  it('measures the first page', async () => {
    const pdf = documentOf(() => Promise.resolve(page))
    const { result } = renderHook(() => usePdfAspect(pdf))
    await waitFor(() => expect(result.current).toBe(1.5))
  })

  it('is null without a document, and for a page that cannot be read', async () => {
    expect(renderHook(() => usePdfAspect(null)).result.current).toBeNull()
    const broken = documentOf(() => Promise.reject(new Error('bad')))
    const { result } = renderHook(() => usePdfAspect(broken))
    await act(() => Promise.resolve())
    expect(result.current).toBeNull()
  })

  it('ignores a page that arrives after the document changed', async () => {
    let arrive!: (value: unknown) => void
    const pending = documentOf(() => new Promise((resolve) => { arrive = resolve }))
    const { result, rerender } = renderHook(({ doc }) => usePdfAspect(doc), { initialProps: { doc: pending as PDFDocumentProxy | null } })
    rerender({ doc: null })
    arrive(page)
    await act(() => Promise.resolve())
    expect(result.current).toBeNull()
  })
})
