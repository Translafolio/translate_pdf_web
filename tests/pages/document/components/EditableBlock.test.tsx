import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import EditableBlock from '@/pages/document/components/EditableBlock'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { useBlockEditor } from '@/pages/document/hooks/useBlockEditor'
import { makeBlock } from '@support/factories'

vi.mock('@/pages/document/hooks/useBlockEditor', () => ({ useBlockEditor: vi.fn() }))

const editor = { text: 'text 1.1', edited: false, empty: false, change: vi.fn(), flush: vi.fn(), revert: vi.fn() }
const block = makeBlock(1, 1)
const show = (changes: Partial<typeof editor> = {}) => {
  vi.mocked(useBlockEditor).mockReturnValue({ ...editor, ...changes })
  return render(<EditableBlock runId="run-1" block={block} />)
}
const textbox = () => screen.getByRole('textbox', { name: OVERVIEW_COPY.blockLabel(1, 1) })
const clipboard = (writeText: unknown) => Object.defineProperty(navigator, 'clipboard', { value: writeText ? { writeText } : undefined, configurable: true })

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers({ shouldAdvanceTime: true })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('EditableBlock', () => {
  it('edits the block of the run through its editor', () => {
    show()
    expect(useBlockEditor).toHaveBeenCalledWith('run-1', block)
    expect(textbox()).toHaveValue('text 1.1')
    expect(screen.getByText('source 1.1')).toBeInTheDocument()
  })

  it('hands what is typed and the lost focus to the editor', async () => {
    show()
    fireEvent.change(textbox(), { target: { value: 'mine' } })
    expect(editor.change).toHaveBeenCalledWith('mine')
    fireEvent.blur(textbox())
    expect(editor.flush).toHaveBeenCalledTimes(1)
  })

  it('marks an edited block, and reverts it on request', async () => {
    show({ edited: true })
    expect(screen.getByTitle(OVERVIEW_COPY.editedMark)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.revert }))
    expect(editor.revert).toHaveBeenCalledTimes(1)
  })

  it('offers no revert for a block nobody edited', () => {
    show()
    expect(screen.queryByTitle(OVERVIEW_COPY.editedMark)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: OVERVIEW_COPY.revert })).not.toBeInTheDocument()
  })

  it('says an empty text is not saved, and marks the field invalid', () => {
    show({ text: '', empty: true })
    expect(textbox()).toBeInvalid()
    expect(screen.getByText(OVERVIEW_COPY.emptyBlock)).toBeInTheDocument()
    expect(textbox()).toHaveAccessibleDescription(expect.stringContaining(OVERVIEW_COPY.emptyBlock))
  })

  it('copies the source, and says so for a moment', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboard(writeText)
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.copySource }))
    expect(writeText).toHaveBeenCalledWith('source 1.1')
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.copied })).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(1600))
    expect(screen.queryByRole('button', { name: OVERVIEW_COPY.copied })).not.toBeInTheDocument()
  })

  it('copies the translation from the menu', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    clipboard(writeText)
    show({ text: 'my text' })
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.more }))
    await userEvent.click(await screen.findByRole('menuitem', { name: OVERVIEW_COPY.copyTranslation }))
    expect(writeText).toHaveBeenCalledWith('my text')
  })

  it('copes without a clipboard, or when it refuses', async () => {
    clipboard(undefined)
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.copySource }))
    await act(() => vi.advanceTimersByTimeAsync(1600))
    const refuse = vi.fn().mockRejectedValue(new Error('denied'))
    clipboard(refuse)
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.copySource }))
    expect(refuse).toHaveBeenCalledWith('source 1.1')
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.copied })).toBeInTheDocument()
  })
})
