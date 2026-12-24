import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TextEditor from '@/pages/document/components/TextEditor'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { useTextEdits } from '@/pages/document/stores/useTextEdits'
import { editedPages, renderingPages } from '@/shared/utils/storage/editedPages'
import { makeFile, makeRun, step } from '@support/factories'

vi.mock('@/pages/document/components/EditorPage', () => ({
  default: ({ runId, page }: { runId: string; page: number }) => <p>{`editor page ${page} of ${runId}`}</p>,
}))
vi.mock('@/pages/document/components/SaveIndicator', () => ({ default: () => <span>save indicator</span> }))
vi.mock('@/pages/document/components/UpdatePdfBar', () => ({ default: () => <span>update bar</span> }))

const file = makeFile({ id: 'file-1', page_count: 3 })
const done = [step({ name: 'translation', status: 'completed' }), step({ name: 'rendering', status: 'completed' })]
const completed = makeRun({ id: 'run-1', status: 'completed', steps: done })
const running = makeRun({ id: 'run-2', status: 'running' })

beforeEach(() => {
  localStorage.clear()
  useTextEdits.setState({ runId: null, saves: {}, retries: {}, pendingPages: [], touched: false })
})

describe('TextEditor', () => {
  it('shows each translated page of the run, with the save state and the update bar', () => {
    render(<TextEditor file={file} run={completed} waiting={false} />)
    expect(screen.getByRole('heading', { name: OVERVIEW_COPY.text })).toBeInTheDocument()
    expect(screen.getByText(OVERVIEW_COPY.textIntro)).toBeInTheDocument()
    expect(screen.getAllByText(/^editor page /).map((page) => page.textContent)).toEqual([
      'editor page 1 of run-1',
      'editor page 2 of run-1',
      'editor page 3 of run-1',
    ])
    expect(screen.getByText('save indicator')).toBeInTheDocument()
    expect(screen.getByText('update bar')).toBeInTheDocument()
  })

  it('lists only the pages the run translated', () => {
    render(<TextEditor file={file} run={{ ...completed, options: { ...completed.options, pages: [2] } }} waiting={false} />)
    expect(screen.getAllByText(/^editor page /).map((page) => page.textContent)).toEqual(['editor page 2 of run-1'])
  })

  it('opens the run in the edits store, and the next one when it changes', () => {
    editedPages.set('run-1', [2])
    const { rerender } = render(<TextEditor file={file} run={completed} waiting={false} />)
    expect(useTextEdits.getState()).toMatchObject({ runId: 'run-1', pendingPages: [2] })
    rerender(<TextEditor file={file} run={{ ...completed, id: 'run-9' }} waiting={false} />)
    expect(useTextEdits.getState().runId).toBe('run-9')
  })

  it('says there is no text yet', () => {
    render(<TextEditor file={file} run={null} waiting={false} />)
    expect(screen.getByText(OVERVIEW_COPY.textNone)).toBeInTheDocument()
    expect(screen.getByText(OVERVIEW_COPY.textNoneText)).toBeInTheDocument()
    expect(screen.queryByText('save indicator')).not.toBeInTheDocument()
    expect(useTextEdits.getState().runId).toBeNull()
  })

  it('asks to wait while a translation is under way', () => {
    render(<TextEditor file={file} run={null} waiting />)
    expect(screen.getByText(OVERVIEW_COPY.textWaiting)).toBeInTheDocument()
  })

  it('drops the pages of a PDF update that succeeded', () => {
    renderingPages.set('run-1', [2])
    render(<TextEditor file={file} run={completed} waiting={false} />)
    expect(renderingPages.get('run-1')).toEqual([])
    expect(useTextEdits.getState().pendingPages).toEqual([])
  })

  it('brings the pages back when the PDF update did not succeed', () => {
    renderingPages.set('run-1', [2])
    const failedRender = { ...completed, steps: [step({ name: 'rendering', status: 'stopped' })] }
    render(<TextEditor file={file} run={failedRender} waiting={false} />)
    expect(useTextEdits.getState().pendingPages).toEqual([2])
    expect(editedPages.get('run-1')).toEqual([2])
  })

  it('leaves the pages alone while the run is not settled', () => {
    renderingPages.set('run-2', [2])
    render(<TextEditor file={file} run={running} waiting />)
    expect(renderingPages.get('run-2')).toEqual([2])
  })
})
