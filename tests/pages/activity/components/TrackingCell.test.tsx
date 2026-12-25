import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { completedRun, failedRun, runningRun, step } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import TrackingCell from '@/pages/activity/components/TrackingCell'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

const renderCell = (run = runningRun(), { deleted = false, onCanceled = vi.fn() } = {}) =>
  renderWithRouter(<TrackingCell run={run} fileName="live.pdf" deleted={deleted} onCanceled={onCanceled} />)

describe('TrackingCell', () => {
  it('shows a ring with the percent done, and a button that stops the run', async () => {
    await renderCell()
    expect(screen.getByRole('progressbar', { name: ACTIVITY_COPY.progress(50) })).toBeInTheDocument()
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ACTIVITY_COPY.cancel('live.pdf') })).toBeInTheDocument()
  })

  it('cancels the run and says so', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({}))
    const onCanceled = vi.fn()
    await renderCell(runningRun(), { onCanceled })
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.cancel('live.pdf') }))
    expect(post).toHaveBeenCalledWith('/runs/{run_id}/cancel', { params: { path: { run_id: 'run-live' } } })
    await waitFor(() => expect(onCanceled).toHaveBeenCalledOnce())
  })

  it('says when canceling failed, and clears that when it tries again', async () => {
    const post = spyApi('POST').mockReturnValue(apiFailed(500))
    const onCanceled = vi.fn()
    await renderCell(runningRun(), { onCanceled })
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.cancel('live.pdf') }))
    expect(await screen.findByRole('status')).toHaveTextContent(ACTIVITY_COPY.cancelFailed)
    expect(onCanceled).not.toHaveBeenCalled()
    post.mockReturnValue(apiOk({}))
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.cancel('live.pdf') }))
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('cannot stop a run that is rendering again, and shows how far it got', async () => {
    const rendering = completedRun({
      id: 'run-live',
      rendering: true,
      finished_at: null,
      steps: [step({ name: 'ocr', status: 'completed' }), step({ name: 'translation', status: 'completed' }), step({ name: 'rendering', status: 'running', completed_pages: 1, total_pages: 4 })],
    })
    await renderCell(rendering)
    expect(screen.getByRole('progressbar', { name: ACTIVITY_COPY.progress(25) })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ACTIVITY_COPY.cancel('live.pdf') })).not.toBeInTheDocument()
  })

  it('offers to retry a failed run of a document that is still there', async () => {
    await renderCell(failedRun())
    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('has nothing to offer for a failed run of a deleted document, or a finished one', async () => {
    const { unmount } = await renderCell(failedRun(), { deleted: true })
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    unmount()
    await renderCell(completedRun())
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
