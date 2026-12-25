import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useHotkey } from '@/shared/hooks/useHotkey'

afterEach(() => vi.restoreAllMocks())

describe('useHotkey', () => {
  const press = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', { cancelable: true, ...init })
    window.dispatchEvent(event)
    return event
  }

  it('runs the latest handler on Ctrl or ⌘ plus the key, and stops the browser default', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender, unmount } = renderHook(({ handler }) => useHotkey('k', handler), { initialProps: { handler: first } })
    rerender({ handler: second })
    expect(press({ key: 'K', ctrlKey: true }).defaultPrevented).toBe(true)
    press({ key: 'k', metaKey: true })
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(2)
    unmount()
    press({ key: 'k', ctrlKey: true })
    expect(second).toHaveBeenCalledTimes(2)
  })

  it('ignores other keys and other modifiers', () => {
    const handler = vi.fn()
    renderHook(() => useHotkey('k', handler))
    press({ key: 'k' })
    press({ key: 'j', ctrlKey: true })
    press({ key: 'k', ctrlKey: true, altKey: true })
    press({ key: 'k', ctrlKey: true, shiftKey: true })
    expect(handler).not.toHaveBeenCalled()
  })
})
