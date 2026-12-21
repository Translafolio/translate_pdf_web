import { useEffect, useEffectEvent } from 'react'

type WorkspaceKeys = {
  previousPage: () => void
  nextPage: () => void
  zoomIn: () => void
  zoomOut: () => void
}

const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])
const OWN_KEYS = '[role="menu"], [role="listbox"], [role="dialog"], [role="slider"]'

/** Fields and widgets that use these keys themselves. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || TYPING_TAGS.has(target.tagName) || target.closest(OWN_KEYS) !== null)

const PREVIOUS_KEYS = new Set(['PageUp', 'ArrowLeft'])
const NEXT_KEYS = new Set(['PageDown', 'ArrowRight'])
const ZOOM_IN_KEYS = new Set(['+', '='])

/** PgUp/PgDn and ←/→ change pages; Ctrl + and Ctrl − zoom (PLAN.md §5.4). */
export const useWorkspaceKeys = (keys: WorkspaceKeys) => {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey) return
    if (event.shiftKey && !ZOOM_IN_KEYS.has(event.key)) return
    if (event.ctrlKey || event.metaKey) {
      if (ZOOM_IN_KEYS.has(event.key)) keys.zoomIn()
      else if (event.key === '-') keys.zoomOut()
      else return
      event.preventDefault()
      return
    }
    if (isTyping(event.target)) return
    if (PREVIOUS_KEYS.has(event.key)) keys.previousPage()
    else if (NEXT_KEYS.has(event.key)) keys.nextPage()
    else return
    event.preventDefault()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
