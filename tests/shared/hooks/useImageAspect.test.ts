import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useImageAspect } from '@/shared/hooks/useImageAspect'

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

describe('useImageAspect', () => {
  const stubImage = (decode: () => Promise<void>, size = { naturalWidth: 200, naturalHeight: 100 }) =>
    vi.stubGlobal(
      'Image',
      class {
        src = ''
        naturalWidth = size.naturalWidth
        naturalHeight = size.naturalHeight
        decode = decode
      },
    )

  it('measures the image as height over width', async () => {
    stubImage(() => Promise.resolve())
    const { result } = renderHook(() => useImageAspect('a.png'))
    await waitFor(() => expect(result.current).toBe(0.5))
  })

  it('is null without a source, and for an image that cannot be read', async () => {
    stubImage(() => Promise.reject(new Error('bad')))
    expect(renderHook(() => useImageAspect(null)).result.current).toBeNull()
    const { result } = renderHook(() => useImageAspect('bad.png'))
    await act(() => Promise.resolve())
    expect(result.current).toBeNull()
  })

  it('forgets the old measure when the source changes, and ignores a late answer', async () => {
    let finish!: () => void
    stubImage(() => new Promise<void>((resolve) => { finish = resolve }))
    const { result, rerender } = renderHook(({ source }) => useImageAspect(source), { initialProps: { source: 'a.png' as string | null } })
    rerender({ source: null })
    finish()
    await act(() => Promise.resolve())
    expect(result.current).toBeNull()
  })
})
