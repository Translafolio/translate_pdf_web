import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import UpdatePdfBar from '@/pages/workspace/components/UpdatePdfBar'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { useTextEdits } from '@/pages/workspace/stores/useTextEdits'
import { useJobActions } from '@/shared/hooks/useJobActions'
import type { Run } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeFile, makeRun } from '@support/factories'

vi.mock('@/shared/hooks/useJobActions', () => ({ useJobActions: vi.fn() }))

const file = makeFile({ id: 'file-1' })
const run = makeRun({ id: 'run-1', status: 'completed' })
const renderPages = vi.fn()

const show = (changes: Partial<Run> = {}, pending: number[] = [1, 2]) => {
  useTextEdits.setState({ runId: 'run-1', pendingPages: pending })
  return render(<UpdatePdfBar file={file} run={{ ...run, ...changes }} />)
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  vi.mocked(useJobActions).mockReturnValue({ render: renderPages } as unknown as ReturnType<typeof useJobActions>)
})

describe('UpdatePdfBar', () => {
  it('shows nothing while no page is edited', () => {
    const { container } = show({}, [])
    expect(container).toBeEmptyDOMElement()
  })

  it('counts the edited pages', () => {
    show({}, [3])
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.pagesEdited(1))
    expect(screen.getByRole('region', { name: OVERVIEW_COPY.updatePdf })).toBeInTheDocument()
  })

  it('renders the edited pages again, then hands them to the store', async () => {
    renderPages.mockResolvedValue(undefined)
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    expect(renderPages).toHaveBeenCalledWith(file, expect.objectContaining({ id: 'run-1' }), [1, 2])
    await waitFor(() => expect(useTextEdits.getState().pendingPages).toEqual([]))
  })

  it('leaves a different run pending if navigation happens during submission', async () => {
    renderPages.mockImplementationOnce(async () => useTextEdits.setState({ runId: 'other', pendingPages: [1] }))
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    expect(useTextEdits.getState().pendingPages).toEqual([1])
  })

  it('shows it is busy while the request is under way', async () => {
    let finish = () => {}
    renderPages.mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)))
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf })).toHaveAttribute('aria-busy', 'true')
    finish()
    await waitFor(() => expect(screen.queryByRole('region')).not.toBeInTheDocument())
  })

  it('says why the update failed, and keeps the pages pending', async () => {
    renderPages.mockRejectedValue(new ApiError(500, null, null))
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    expect(await screen.findByText(new RegExp(OVERVIEW_COPY.updateFailed))).toBeInTheDocument()
    expect(useTextEdits.getState().pendingPages).toEqual([1, 2])
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf })).toBeEnabled()
  })

  it('clears the failure on the next try', async () => {
    renderPages.mockRejectedValueOnce(new Error('x')).mockResolvedValue(undefined)
    show()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    await screen.findByText(new RegExp(OVERVIEW_COPY.updateFailed))
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf }))
    await waitFor(() => expect(screen.queryByText(new RegExp(OVERVIEW_COPY.updateFailed))).not.toBeInTheDocument())
  })

  it('waits while the PDF renders', () => {
    show({ rendering: true })
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.updating)
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf })).toBeDisabled()
  })

  it('waits while a save is under way', () => {
    const view = show()
    view.rerender(<UpdatePdfBar file={file} run={run} blocked />)
    expect(screen.getByRole('button', { name: OVERVIEW_COPY.updatePdf })).toBeDisabled()
  })
})
