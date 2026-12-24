import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'

afterEach(() => vi.restoreAllMocks())

describe('useMediaQuery', () => {
  const stubMatchMedia = (matches: boolean) => {
    const listeners = new Set<() => void>()
    const list = {
      matches,
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(list))
    return { listeners, change: (next: boolean) => { list.matches = next; listeners.forEach((l) => l()) } }
  }

  afterEach(() => vi.unstubAllGlobals())

  it('says no when rendered on a server, which has no window', () => {
    stubMatchMedia(true)
    const Probe = () => <p>{String(useMediaQuery('(min-width: 600px)'))}</p>
    expect(renderToString(<Probe />)).toContain('false')
  })

  it('follows the query as the window changes, and stops listening on unmount', () => {
    const media = stubMatchMedia(false)
    const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 600px)'))
    expect(result.current).toBe(false)
    act(() => media.change(true))
    expect(result.current).toBe(true)
    unmount()
    expect(media.listeners.size).toBe(0)
  })
})
