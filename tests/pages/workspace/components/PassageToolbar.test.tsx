import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import PassageToolbar from '@/pages/workspace/components/PassageToolbar'
import type { PassageEditor } from '@/pages/workspace/hooks/usePassageEditor'
import { passageValues } from '@/pages/workspace/utils/passageDraft'
import { makeBlock } from '@support/factories'

it('exposes shortcuts, font override and restoration of removed text', () => {
  const block = makeBlock(1, 1)
  const values = { ...passageValues(block), font_size: 18, background_color: '#123456' }
  const editor = {
    draft: { block, values },
    canUndo: true,
    canRedo: true,
    undo: vi.fn(),
    redo: vi.fn(),
    change: vi.fn(),
    remove: vi.fn(),
  } as unknown as PassageEditor
  const view = render(<PassageToolbar editor={editor} />)
  fireEvent.click(screen.getByTitle('Undo (Ctrl + Z)'))
  fireEvent.click(screen.getByTitle('Redo (Ctrl + Y)'))
  expect(editor.undo).toHaveBeenCalledOnce()
  expect(editor.redo).toHaveBeenCalledOnce()
  const size = screen.getByLabelText('Font size (pt)')
  fireEvent.change(size, { target: { value: '16' } })
  expect(editor.change).toHaveBeenCalledWith({ font_size: 16 })
  fireEvent.change(size, { target: { value: '' } })
  expect(editor.change).toHaveBeenCalledWith({ font_size: null })
  view.rerender(<PassageToolbar editor={{ ...editor, draft: { block, values: { ...values, show_original: true } } }} />)
  expect(size).toBeDisabled()
  fireEvent.click(screen.getByLabelText('Restore translation'))
  expect(editor.remove).toHaveBeenCalledOnce()
})
