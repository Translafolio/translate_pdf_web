import { useEffect, useEffectEvent } from 'react'
import type { PassageEditor } from './usePassageEditor'

type PassageShortcuts = Pick<PassageEditor, 'draft' | 'locked' | 'canUndo' | 'canRedo' | 'undo' | 'redo' | 'remove'>

const OWN_KEYS = 'input, textarea, select, [contenteditable]:not([contenteditable="false" i]), [role="textbox"], [role="combobox"], [role="menu"], [role="listbox"], [role="dialog"], [role="slider"]'
const WORKSPACE = '[data-passage-workspace]'

const acceptsPassageKeys = (event: KeyboardEvent) => {
  const { target } = event
  const focused = target instanceof Element && target !== document.body ? target : document.activeElement
  if (!focused || focused === document.body) return true
  return focused.closest(WORKSPACE) !== null && focused.closest(OWN_KEYS) === null
}

/** Editing shortcuts are active only while a passage is selected in the editor. */
export const usePassageShortcuts = (editor: PassageShortcuts) => {
  const enabled = Boolean(editor.draft && !editor.locked)
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.metaKey || event.shiftKey) return
    if (!acceptsPassageKeys(event)) return

    const key = event.key.toLowerCase()
    if (event.ctrlKey && key === 'z' && editor.canUndo) editor.undo()
    else if (event.ctrlKey && key === 'y' && editor.canRedo) editor.redo()
    else if (!event.ctrlKey && key === 'delete' && editor.draft?.block && !editor.draft.remove && !editor.draft.values.show_original)
      editor.remove()
    else return

    event.preventDefault()
  })

  useEffect(() => {
    if (!enabled) return
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [enabled])
}
