import { useEffect, useRef } from 'react'

/**
 * Runs `handler` on Ctrl+key or ⌘+key, such as Ctrl+K for search. The browser
 * default for that combination is prevented.
 */
export const useHotkey = (key: string, handler: () => void) => {
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() !== key.toLowerCase()) return
      event.preventDefault()
      handlerRef.current()
    }
    // Capture phase on window: the app sees the shortcut before page widgets
    // (such as Vite DevTools in development) that bind the same keys.
    window.addEventListener('keydown', onKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [key])
}
