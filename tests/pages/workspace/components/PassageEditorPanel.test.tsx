import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PassageToolbar from '@/pages/workspace/components/PassageToolbar'
import PassageEditorPanel from '@/pages/workspace/components/PassageEditorPanel'
import { PASSAGE_COPY } from '@/pages/workspace/constants/passageEditorCopy'
import type { PassageEditor } from '@/pages/workspace/hooks/usePassageEditor'
import { passageValues } from '@/pages/workspace/utils/passageDraft'
import { makeBlock } from '@support/factories'

const history = vi.hoisted(() => ({ props: null as null | { restore: (value: string) => void; revert: () => void } }))
vi.mock('@/pages/workspace/components/BlockHistory', () => ({
  default: (props: NonNullable<typeof history.props>) => {
    history.props = props
    return 'History control'
  },
}))

const size = { width: 200, height: 300 }
const block = makeBlock(4, 1, { bbox: { x: 8, y: 30, width: 14, height: 25 } })
const second = makeBlock(4, 2)
const ready = (data = [block, second]) => ({ data, isPending: false, isError: false }) as PassageEditor['passages']
const button = (name: string) => screen.getByRole('button', { name })
const number = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })
const initial = (changes: Partial<PassageEditor> = {}): PassageEditor => ({
  page: 4,
  passages: ready(),
  draft: null,
  previews: {},
  dirty: false,
  saving: false,
  saved: false,
  locked: false,
  valid: true,
  error: null,
  choose: vi.fn(),
  change: vi.fn(),
  resize: vi.fn(),
  beginResize: vi.fn(),
  endResize: vi.fn(),
  canUndo: false,
  canRedo: false,
  undo: vi.fn(),
  redo: vi.fn(),
  restore: vi.fn(),
  cancel: vi.fn(),
  save: vi.fn(),
  add: vi.fn(),
  remove: vi.fn(),
  ...changes,
})
const show = (changes: Partial<PassageEditor> = {}, props: Partial<Parameters<typeof PassageEditorPanel>[0]> = {}) => {
  const editor = initial(changes)
  const close = vi.fn()
  return {
    ...render(
      <>
        <PassageToolbar editor={editor} />
        <PassageEditorPanel
          editor={editor}
          size={size}
          failed={false}
          translated={true}
          runId="run"
          language="es"
          close={close}
          {...props}
        />
      </>,
    ),
    editor,
    close,
  }
}

beforeEach(() => {
  history.props = null
})

describe('PassageEditorPanel', () => {
  it('lets the reader close the editor, add a box, or choose a saved passage', async () => {
    const { editor, close } = show()
    expect(screen.getByRole('region', { name: PASSAGE_COPY.title(4) })).toBeVisible()
    expect(screen.getByText(PASSAGE_COPY.choose)).toBeVisible()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: PASSAGE_COPY.passages }), block.id)
    expect(editor.choose).toHaveBeenLastCalledWith(block)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } })
    expect(editor.choose).toHaveBeenCalledTimes(1)
    await userEvent.click(button(PASSAGE_COPY.add))
    expect(editor.add).toHaveBeenCalledWith(size)
    await userEvent.click(button(PASSAGE_COPY.close))
    expect(close).toHaveBeenCalledOnce()
  })

  it('shows when the page is untranslated, opening, or could not open', () => {
    const view = show({}, { size: null, translated: false })
    expect(screen.getByText(PASSAGE_COPY.pageUnavailable)).toBeVisible()
    view.rerender(
      <PassageEditorPanel
        editor={view.editor}
        size={null}
        failed={false}
        translated
        runId="run"
        language="en"
        close={view.close}
      />,
    )
    expect(screen.getByText(PASSAGE_COPY.waitingForPage)).toBeVisible()
    view.rerender(
      <PassageEditorPanel
        editor={view.editor}
        size={null}
        failed
        translated
        runId="run"
        language="en"
        close={view.close}
      />,
    )
    expect(screen.getByText(PASSAGE_COPY.pageFailed)).toBeVisible()
  })

  it('reports loading and retries a passage request', async () => {
    const refetch = vi.fn()
    const view = show({ passages: { isPending: true } as PassageEditor['passages'] })
    expect(screen.getByText(PASSAGE_COPY.loading)).toBeVisible()
    const editor = initial({
      passages: { isPending: false, isError: true, refetch } as unknown as PassageEditor['passages'],
    })
    view.rerender(
      <PassageEditorPanel
        editor={editor}
        size={size}
        failed={false}
        translated
        runId="run"
        language="en"
        close={view.close}
      />,
    )
    await userEvent.click(button(PASSAGE_COPY.retry))
    expect(refetch).toHaveBeenCalledOnce()
  })

  it('allows adding the first passage on an empty page', () => {
    show({ passages: ready([]) })
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(button(PASSAGE_COPY.add)).toBeEnabled()
  })

  it('edits text, the box dimensions and its independent background and text opacity', async () => {
    const { editor } = show({ draft: { block, values: passageValues(block) }, dirty: true })
    expect(screen.getByText(block.source_text)).toBeVisible()
    const translation = screen.getByRole('textbox', { name: PASSAGE_COPY.translation })
    expect(translation).toHaveAttribute('lang', 'es')
    fireEvent.change(translation, { target: { value: 'Typed correction' } })
    expect(editor.change).toHaveBeenLastCalledWith({ translated_text: 'Typed correction' })
    expect(screen.getByLabelText(PASSAGE_COPY.background)).toBeChecked()
    expect(screen.getByLabelText(PASSAGE_COPY.backgroundColor)).toHaveValue('#ffffff')
    expect(screen.getByLabelText(PASSAGE_COPY.backgroundOpacity)).toHaveValue(100)
    number(PASSAGE_COPY.width, '120.25')
    expect(editor.resize).toHaveBeenLastCalledWith({ ...block.bbox, width: 120.25 }, size)
    number(PASSAGE_COPY.height, '')
    expect(editor.resize).toHaveBeenCalledTimes(1)
    number(PASSAGE_COPY.height, '-3')
    expect(editor.resize).toHaveBeenLastCalledWith({ ...block.bbox, height: 0 }, size)
    fireEvent.change(screen.getByLabelText(PASSAGE_COPY.backgroundColor), { target: { value: '#12ab34' } })
    expect(editor.change).toHaveBeenLastCalledWith({ background_color: '#12ab34' })
    number(PASSAGE_COPY.backgroundOpacity, '55')
    expect(editor.change).toHaveBeenLastCalledWith({ background_opacity: 0.55 })
    number(PASSAGE_COPY.textOpacity, '105')
    expect(editor.change).toHaveBeenLastCalledWith({ text_opacity: 1 })
    await userEvent.click(screen.getByLabelText(PASSAGE_COPY.background))
    expect(editor.change).toHaveBeenLastCalledWith({ background_enabled: false })
    expect(button(PASSAGE_COPY.close)).toBeDisabled()
    await userEvent.click(button(PASSAGE_COPY.save))
    await userEvent.click(button(PASSAGE_COPY.cancel))
    expect(editor.save).toHaveBeenCalledOnce()
    expect(editor.cancel).toHaveBeenCalledOnce()
  })

  it('shows status and validation, and disables background settings when switched off', () => {
    show({
      draft: { block, values: { ...passageValues(block), background_enabled: false, text_opacity: 0.3 } },
      saved: true,
      error: new Error('Try later'),
      dirty: true,
      valid: false,
    })
    expect(screen.getByText('Saved')).toBeVisible()
    expect(screen.getByText(PASSAGE_COPY.invalid)).toBeVisible()
    expect(screen.getByText(new RegExp(PASSAGE_COPY.saveFailed))).toBeVisible()
    expect(screen.getByLabelText(PASSAGE_COPY.backgroundColor)).toBeDisabled()
    expect(screen.getByLabelText(PASSAGE_COPY.backgroundOpacity)).toBeDisabled()
    expect(screen.getByLabelText(PASSAGE_COPY.textOpacity)).toHaveValue(30)
    expect(button(PASSAGE_COPY.save)).toBeDisabled()
  })

  it('offers text restore and the history control for a machine passage', async () => {
    const original = { ...block, original_translated_text: 'Previous machine text' }
    const { editor } = show({ draft: { block: original, values: passageValues(original) } })
    await userEvent.click(button(PASSAGE_COPY.restore))
    expect(editor.restore).toHaveBeenCalledOnce()
    expect(screen.getByText('History control')).toBeVisible()
    history.props?.restore('Old text')
    history.props?.revert()
    expect(editor.change).toHaveBeenCalledWith({ translated_text: 'Old text' })
    expect(editor.restore).toHaveBeenCalledTimes(2)
    expect(button(PASSAGE_COPY.save)).toBeDisabled()
  })

  it('can stage removing an added passage and disables controls while saving', async () => {
    const added = { ...block, added: true }
    const draft = { block: added, values: passageValues(added) }
    const { editor, rerender, close } = show({ draft })
    expect(screen.queryByText(added.source_text)).toBeNull()
    await userEvent.click(button(PASSAGE_COPY.remove))
    expect(editor.remove).toHaveBeenCalledOnce()
    rerender(
      <PassageEditorPanel
        editor={{ ...editor, draft: { ...draft, remove: true }, locked: true, saving: true, dirty: true }}
        size={size}
        failed={false}
        translated
        runId="run"
        language="es"
        close={close}
      />,
    )
    expect(screen.getByText(PASSAGE_COPY.removeReady)).toBeVisible()
    expect(button(PASSAGE_COPY.cancel)).toBeDisabled()
    expect(button(PASSAGE_COPY.save)).toBeDisabled()
  })
})

it('previews an unsaved new passage without offering history', () => {
  show({ draft: { block: null, values: { ...passageValues(block), translated_text: 'New text' } }, dirty: true })
  expect(screen.getByRole('textbox', { name: PASSAGE_COPY.translation })).toHaveValue('New text')
  expect(screen.queryByText('History control')).toBeNull()
})

it('explains why a removed translation cannot be edited until restored', () => {
  show({ draft: { block, values: { ...passageValues(block), show_original: true } } })
  expect(screen.getByText(/Original content shown/)).toBeVisible()
  expect(screen.getByRole('textbox', { name: PASSAGE_COPY.translation })).toBeDisabled()
})
