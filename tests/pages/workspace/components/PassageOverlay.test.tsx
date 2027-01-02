import { render, screen, fireEvent } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import PassageOverlay from '@/pages/workspace/components/PassageOverlay'
import type { PassageEditor } from '@/pages/workspace/hooks/usePassageEditor'
import { passageValues } from '@/pages/workspace/utils/passageDraft'
import { makeBlock } from '@support/factories'
import type { TextBlock } from '@/shared/models/api'

const query = vi.hoisted(() => ({ data: undefined as TextBlock[] | undefined }))
vi.mock('@/pages/workspace/hooks/usePageBlocks', () => ({ usePageBlocks: () => query }))
const surface = { width: 200, height: 200, rotation: 0, scale: 2, canvas: document.createElement('canvas') }
surface.canvas.getContext = vi.fn(() => null)
const box = { x: 10, y: 15, width: 80, height: 20 }
const block = makeBlock(1, 1, { bbox: box })
const props = { surface, language: 'en', page: 1, runId: 'run' }
const values = { ...passageValues(block), translated_text: '<b>New</b> words' }
const resize = vi.fn(),
  choose = vi.fn()
const editor = (changes: Partial<PassageEditor> = {}) =>
  ({
    draft: { block, values },
    choose,
    resize,
    beginResize: vi.fn(),
    endResize: vi.fn(),
    dirty: true,
    ...changes,
  }) as PassageEditor
beforeEach(() => {
  query.data = [block, makeBlock(1, 2)]
})
it('previews saved updates without interactive controls after reopening', () => {
  query.data = undefined
  const view = render(<PassageOverlay {...props} />)
  expect(screen.queryByRole('button')).toBeNull()
  query.data = [{ ...block, added: true }, makeBlock(1, 2, { background_enabled: false })]
  view.rerender(<PassageOverlay {...props} saved={{ [block.id]: null, 'b1-2': box }} />)
  expect(screen.getByText('text 1.1')).toBeInTheDocument()
  expect(screen.getByText('text 1.2')).toBeInTheDocument()
  expect(screen.queryByRole('button')).toBeNull()
})
it('keeps printed lettering until editing, then moves and resizes the selected passage', () => {
  const view = render(<PassageOverlay {...props} editor={editor({ dirty: false })} />)
  const button = screen.getByRole('button', { name: 'Passage 1' })
  expect(screen.queryByText('New words')).toBeNull()
  fireEvent.click(button)
  const second = screen.getByRole('button', { name: 'Passage 2' })
  fireEvent.pointerDown(second)
  fireEvent.click(second)
  expect(choose).toHaveBeenCalledWith(query.data![1])
  view.rerender(<PassageOverlay {...props} editor={editor()} />)
  expect(second).toBeDisabled()
  expect(screen.getByText('New words')).toBeInTheDocument()
  button.setPointerCapture = vi.fn()
  fireEvent.pointerDown(button, { button: 2 })
  fireEvent.pointerMove(button, { clientX: 10 })
  expect(resize).not.toHaveBeenCalled()
  drag(button)
  expect(resize).toHaveBeenCalledWith({ ...box, x: 14, y: 20 }, surface)
  drag(screen.getByLabelText('Resize text box'))
  expect(resize).toHaveBeenCalledWith({ ...box, width: 84, height: 25 }, surface)
  view.rerender(<PassageOverlay {...props} editor={editor({ draft: { block, values, remove: true } })} />)
  resize.mockClear()
  drag(button)
  expect(resize).not.toHaveBeenCalled()
  expect(screen.queryByText('New words')).toBeNull()
})
function drag(button: HTMLElement) {
  button.setPointerCapture = vi.fn()
  fireEvent.pointerDown(button, { button: 0, clientX: 2, clientY: 2 })
  fireEvent.pointerMove(button, { clientX: 10, clientY: 12 })
  fireEvent.lostPointerCapture(button)
}
it('shows custom color and opacity for new boxes and respects locks', () => {
  const draft = {
    block: null,
    values: { ...values, background_color: '#112233', background_opacity: 0.6, text_opacity: 0.4 },
  }
  const view = render(<PassageOverlay {...props} editor={editor({ draft })} />)
  expect(screen.getByText('New words')).toHaveStyle({ opacity: '0.4' })
  expect(screen.getByText('New words').previousElementSibling).toHaveStyle({
    opacity: '0.6',
    backgroundColor: 'rgb(17, 34, 51)',
  })
  drag(screen.getByLabelText('New text box'))
  expect(resize).toHaveBeenCalledWith({ ...box, x: 14, y: 20 }, surface)
  view.rerender(
    <PassageOverlay
      {...props}
      saved={{ [block.id]: box }}
      editor={editor({ locked: true, draft: { block, values: { ...values, bbox: { ...box, x: 12 } } } })}
    />,
  )
  expect(screen.queryByLabelText('Resize text box')).toBeNull()
})

it('reveals original pixels at the original bounds when removing a moved translation', () => {
  const source = { ...box, x: 30 }
  query.data = [{ ...block, original_bbox: source }]
  const hidden = { ...values, show_original: true }
  const original = { getPage: vi.fn(() => new Promise(() => {})) } as unknown as import('pdfjs-dist').PDFDocumentProxy
  const { container } = render(
    <PassageOverlay {...props} original={original} editor={editor({ draft: { block, values: hidden } })} />,
  )
  expect(container.querySelector('canvas')).toHaveStyle({ left: '60px' })
  expect(screen.queryByText('New words')).toBeNull()
  expect(screen.queryByLabelText('Resize text box')).toBeNull()
  fireEvent.pointerDown(screen.getByLabelText('Passage 1'))
  expect(resize).not.toHaveBeenCalled()
})
