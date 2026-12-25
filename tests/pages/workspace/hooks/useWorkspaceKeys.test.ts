import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWorkspaceKeys } from '@/pages/workspace/hooks/useWorkspaceKeys'

const keys = { previousPage: vi.fn(), nextPage: vi.fn(), zoomIn: vi.fn(), zoomOut: vi.fn() }
const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = window) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}
const calls = () => Object.fromEntries(Object.entries(keys).map(([name, fn]) => [name, fn.mock.calls.length]))
const none = { previousPage: 0, nextPage: 0, zoomIn: 0, zoomOut: 0 }

beforeEach(() => {
  vi.clearAllMocks()
  document.body.innerHTML = ''
})
afterEach(() => document.body.replaceChildren())

describe('useWorkspaceKeys', () => {
  describe('changing pages', () => {
    it.each(['PageUp', 'ArrowLeft'])('goes to the previous page with %s', (key) => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press(key)
      expect(calls()).toEqual({ ...none, previousPage: 1 })
      expect(event.defaultPrevented).toBe(true)
    })

    it.each(['PageDown', 'ArrowRight'])('goes to the next page with %s', (key) => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press(key)
      expect(calls()).toEqual({ ...none, nextPage: 1 })
      expect(event.defaultPrevented).toBe(true)
    })

    it('leaves other keys alone', () => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press('a')
      expect(calls()).toEqual(none)
      expect(event.defaultPrevented).toBe(false)
    })
  })

  describe('zooming', () => {
    it.each(['+', '='])('zooms in with Ctrl and %s', (key) => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press(key, { ctrlKey: true })
      expect(calls()).toEqual({ ...none, zoomIn: 1 })
      expect(event.defaultPrevented).toBe(true)
    })

    it('zooms out with Ctrl and -', () => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press('-', { ctrlKey: true })
      expect(calls()).toEqual({ ...none, zoomOut: 1 })
      expect(event.defaultPrevented).toBe(true)
    })

    it('zooms with Command too', () => {
      renderHook(() => useWorkspaceKeys(keys))
      press('+', { metaKey: true })
      press('-', { metaKey: true })
      expect(calls()).toEqual({ ...none, zoomIn: 1, zoomOut: 1 })
    })

    it('zooms in with Ctrl and Shift, as + needs Shift on many keyboards', () => {
      renderHook(() => useWorkspaceKeys(keys))
      press('+', { ctrlKey: true, shiftKey: true })
      expect(calls()).toEqual({ ...none, zoomIn: 1 })
    })

    it('leaves the other Ctrl shortcuts to the browser', () => {
      renderHook(() => useWorkspaceKeys(keys))
      const event = press('f', { ctrlKey: true })
      expect(calls()).toEqual(none)
      expect(event.defaultPrevented).toBe(false)
    })

    it('zooms even in a field, where Ctrl + and − have no other use', () => {
      renderHook(() => useWorkspaceKeys(keys))
      const input = document.body.appendChild(document.createElement('input'))
      press('+', { ctrlKey: true }, input)
      expect(calls()).toEqual({ ...none, zoomIn: 1 })
    })
  })

  describe('modifiers', () => {
    it('does nothing with Alt, which the browser uses to go back and forward', () => {
      renderHook(() => useWorkspaceKeys(keys))
      press('ArrowLeft', { altKey: true })
      press('+', { altKey: true, ctrlKey: true })
      expect(calls()).toEqual(none)
    })

    it('does not change pages with Shift, which selects', () => {
      renderHook(() => useWorkspaceKeys(keys))
      press('ArrowRight', { shiftKey: true })
      expect(calls()).toEqual(none)
    })
  })

  describe('where the key is pressed', () => {
    const inside = (element: HTMLElement) => {
      const input = document.body.appendChild(element)
      renderHook(() => useWorkspaceKeys(keys))
      const event = press('ArrowRight', {}, input)
      return { event, calls: calls() }
    }

    it.each(['input', 'textarea', 'select'])('leaves the keys to a %s', (tag) => {
      const { event, calls: made } = inside(document.createElement(tag))
      expect(made).toEqual(none)
      expect(event.defaultPrevented).toBe(false)
    })

    it('leaves the keys to editable content', () => {
      const editable = document.createElement('div')
      Object.defineProperty(editable, 'isContentEditable', { value: true })
      expect(inside(editable).calls).toEqual(none)
    })

    it.each(['menu', 'listbox', 'dialog', 'slider'])('leaves the keys to a %s, and what is inside it', (role) => {
      const widget = document.createElement('div')
      widget.setAttribute('role', role)
      const child = widget.appendChild(document.createElement('button'))
      document.body.appendChild(widget)
      renderHook(() => useWorkspaceKeys(keys))
      press('ArrowRight', {}, child)
      expect(calls()).toEqual(none)
    })

    it('changes pages from a button that is not in a widget', () => {
      expect(inside(document.createElement('button')).calls).toEqual({ ...none, nextPage: 1 })
    })

    it('changes pages when the key comes from the window itself', () => {
      renderHook(() => useWorkspaceKeys(keys))
      press('ArrowRight')
      expect(calls()).toEqual({ ...none, nextPage: 1 })
    })
  })

  it('uses the latest functions, without listening again', () => {
    const first = { ...keys, nextPage: vi.fn() }
    const second = { ...keys, nextPage: vi.fn() }
    const { rerender } = renderHook(({ current }) => useWorkspaceKeys(current), { initialProps: { current: first } })
    rerender({ current: second })
    press('ArrowRight')
    expect(first.nextPage).not.toHaveBeenCalled()
    expect(second.nextPage).toHaveBeenCalledTimes(1)
  })

  it('stops listening when it is no longer used', () => {
    const { unmount } = renderHook(() => useWorkspaceKeys(keys))
    unmount()
    press('ArrowRight')
    expect(calls()).toEqual(none)
  })
})
