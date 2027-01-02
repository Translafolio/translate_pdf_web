import { render, renderHook, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { usePassageShortcuts } from '@/pages/workspace/hooks/usePassageShortcuts'
import { newPassage, passageValues } from '@/pages/workspace/utils/passageDraft'
import { makeBlock } from '@support/factories'

const block = makeBlock(1, 1)
const draft = { block, values: passageValues(block) }
const makeEditor = () => ({
  draft,
  locked: false,
  canUndo: true,
  canRedo: true,
  undo: vi.fn(),
  redo: vi.fn(),
  remove: vi.fn(),
})

const press = (target: EventTarget, key: string, modifiers: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key, ...modifiers })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

it('handles editing shortcuts on the viewer or page background while a passage is selected', () => {
  render(<div data-passage-workspace><button type="button">Passage</button></div>)
  const editor = makeEditor()
  const { unmount } = renderHook(() => usePassageShortcuts(editor))

  expect(press(screen.getByRole('button', { name: 'Passage' }), 'Z', { ctrlKey: true })).toBe(true)
  expect(press(document.body, 'y', { ctrlKey: true })).toBe(true)
  expect(press(document, 'Delete')).toBe(true)
  expect(editor.undo).toHaveBeenCalledOnce()
  expect(editor.redo).toHaveBeenCalledOnce()
  expect(editor.remove).toHaveBeenCalledOnce()
  unmount()
  expect(press(window, 'z', { ctrlKey: true })).toBe(false)
})

it('leaves keys to text inputs, editable descendants and controls outside the viewer', () => {
  render(<>
    <button type="button">Sidebar</button>
    <div data-passage-workspace>
      <input aria-label="Position" />
      <textarea aria-label="Translation" />
      <select aria-label="Passages"><option>Passage</option></select>
      <div contentEditable suppressContentEditableWarning><span>Editable content</span></div>
      <div role="textbox" aria-label="Custom field" />
    </div>
  </>)
  const editor = makeEditor()
  renderHook(() => usePassageShortcuts(editor))

  for (const target of [
    screen.getByLabelText('Position'),
    screen.getByLabelText('Translation'),
    screen.getByLabelText('Passages'),
    screen.getByText('Editable content'),
    screen.getByLabelText('Custom field'),
    screen.getByRole('button', { name: 'Sidebar' }),
  ]) {
    expect(press(target, 'z', { ctrlKey: true })).toBe(false)
    expect(press(target, 'y', { ctrlKey: true })).toBe(false)
    expect(press(target, 'Delete')).toBe(false)
  }
  const outside = screen.getByRole('button', { name: 'Sidebar' })
  outside.focus()
  expect(press(window, 'Delete')).toBe(false)
  expect(editor.undo).not.toHaveBeenCalled()
  expect(editor.redo).not.toHaveBeenCalled()
  expect(editor.remove).not.toHaveBeenCalled()
})

it('preserves browser and composing shortcuts and respects earlier key handlers', () => {
  render(<div data-passage-workspace>
    <button type="button" onKeyDown={(event) => event.preventDefault()}>Own key</button>
  </div>)
  const editor = makeEditor()
  renderHook(() => usePassageShortcuts(editor))

  expect(press(screen.getByRole('button', { name: 'Own key' }), 'Delete')).toBe(true)
  expect(press(window, 'z', { ctrlKey: true, isComposing: true })).toBe(false)
  expect(press(window, 'Delete', { repeat: true })).toBe(false)
  expect(press(window, 'y', { ctrlKey: true, altKey: true })).toBe(false)
  expect(press(window, 'z', { metaKey: true })).toBe(false)
  expect(press(window, 'z', { ctrlKey: true, shiftKey: true })).toBe(false)
  expect(press(window, 'Delete', { ctrlKey: true })).toBe(false)
  expect(press(window, 'f', { ctrlKey: true })).toBe(false)
  expect(editor.undo).not.toHaveBeenCalled()
  expect(editor.redo).not.toHaveBeenCalled()
  expect(editor.remove).not.toHaveBeenCalled()
})

it('leaves shortcuts unused when the corresponding operation is unavailable', () => {
  const editor = { ...makeEditor(), canUndo: false, canRedo: false }
  const { rerender } = renderHook(usePassageShortcuts, { initialProps: { ...editor, draft: draft as Parameters<typeof usePassageShortcuts>[0]['draft'] } })
  expect(press(window, 'z', { ctrlKey: true })).toBe(false)
  expect(press(window, 'y', { ctrlKey: true })).toBe(false)

  for (const unavailableDraft of [
    { ...draft, values: { ...draft.values, show_original: true } },
    { ...draft, remove: true },
    newPassage({ width: 100, height: 100 }),
    null,
  ]) {
    rerender({ ...editor, draft: unavailableDraft })
    expect(press(window, 'Delete')).toBe(false)
  }
  rerender({ ...editor, locked: true })
  expect(press(window, 'Delete')).toBe(false)
  expect(editor.undo).not.toHaveBeenCalled()
  expect(editor.redo).not.toHaveBeenCalled()
  expect(editor.remove).not.toHaveBeenCalled()
})
