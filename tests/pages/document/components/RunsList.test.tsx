import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import RunsList, { type RunsListProps } from '@/pages/document/components/RunsList'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { RUN_LABELS } from '@/shared/constants/runLabels'
import type { Run } from '@/shared/models/api'
import * as downloads from '@/shared/utils/api/downloadPdf'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeFile, makeRun, step } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'

const NOW = '2026-06-10T12:00:00Z'
const file = makeFile({ id: 'file-1', name: 'book.pdf', page_count: 2 })
const completed = makeRun({
  id: 'run-1',
  file_id: 'file-1',
  status: 'completed',
  created_at: '2026-06-10T10:00:00Z',
  started_at: '2026-06-10T10:01:00Z',
  finished_at: '2026-06-10T10:06:00Z',
  steps: [step({ name: 'translation', status: 'completed' })],
})
const active = makeRun({
  id: 'run-2',
  file_id: 'file-1',
  status: 'running',
  created_at: '2026-06-10T11:00:00Z',
  started_at: '2026-06-10T11:10:00Z',
  options: { ...makeRun().options, pages: [1] },
})
const failed = makeRun({ id: 'run-3', file_id: 'file-1', status: 'failed', error: 'timed_out', created_at: '2026-06-09T11:00:00Z' })

const show = (props: Partial<RunsListProps> = {}) => {
  const handlers = { onRetry: vi.fn(), onCanceled: vi.fn() }
  return renderWithRouter(<RunsList file={file} runs={[completed]} isPending={false} error={null} {...handlers} {...props} />).then((result) => ({
    ...result,
    ...handlers,
  }))
}

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(NOW) }))
afterEach(() => vi.useRealTimers())

describe('RunsList', () => {
  it('lists each run with its languages, pages, duration and actions', async () => {
    await show({ runs: [active, completed, failed] })
    expect(await screen.findAllByText('JA→EN')).toHaveLength(3)
    expect(screen.getByText(/2 pages · took 5 min/)).toBeInTheDocument()
    expect(screen.getByText(/1 page$/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: RUN_LABELS.details })).toHaveLength(3)
    expect(screen.getAllByRole('link', { name: RUN_LABELS.details })[0]).toHaveAttribute('href', '/documents/file-1/runs/run-2')
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.view })).toHaveAttribute('href', '/documents/file-1/view?view=translated&run=run-1')
    expect(screen.getByRole('button', { name: RUN_LABELS.retry })).toBeInTheDocument()
  })

  it('shows placeholders while the runs load', async () => {
    const { container } = await show({ runs: undefined, isPending: true })
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('says it could not load the runs, and retries', async () => {
    const { onRetry } = await show({ runs: undefined, error: new ApiError(500, null, null) })
    expect(await screen.findByText(OVERVIEW_COPY.runsFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('says the document was never translated', async () => {
    await show({ runs: [] })
    expect(await screen.findByText(OVERVIEW_COPY.runsEmpty)).toBeInTheDocument()
    expect(screen.getByText(OVERVIEW_COPY.runsEmptyText)).toBeInTheDocument()
  })

  it('downloads a run’s translation, and says when that failed', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    await show()
    await userEvent.click(await screen.findByRole('button', { name: OVERVIEW_COPY.download }))
    await waitFor(() => expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'book (EN).pdf'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    download.mockRejectedValue(new Error('offline'))
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.download }))
    expect(await screen.findByRole('alert')).toHaveTextContent(OVERVIEW_COPY.download)
  })

  it('offers no view or download for a run without a result', async () => {
    await show({ runs: [active] })
    await screen.findByRole('link', { name: RUN_LABELS.details })
    expect(screen.queryByRole('link', { name: OVERVIEW_COPY.view })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: OVERVIEW_COPY.download })).not.toBeInTheDocument()
  })

  it('cancels an active run, and tells the page', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({}))
    const { onCanceled } = await show({ runs: [active] })
    await userEvent.click(await screen.findByRole('button', { name: RUN_LABELS.cancel }))
    expect(post).toHaveBeenCalledWith('/runs/{run_id}/cancel', { params: { path: { run_id: 'run-2' } } })
    await waitFor(() => expect(onCanceled).toHaveBeenCalledTimes(1))
  })

  it('says when canceling failed', async () => {
    spyApi('POST').mockReturnValue(apiFailed(500))
    const { onCanceled } = await show({ runs: [active] })
    await userEvent.click(await screen.findByRole('button', { name: RUN_LABELS.cancel }))
    expect(await screen.findByText(/Couldn't cancel/)).toBeInTheDocument()
    expect(onCanceled).not.toHaveBeenCalled()
  })

  it('cannot cancel a run that is rendering again, or one that ended', async () => {
    await show({ runs: [{ ...completed, rendering: true } as Run, failed] })
    await screen.findAllByRole('link', { name: RUN_LABELS.details })
    expect(within(screen.getByRole('list')).queryByRole('button', { name: RUN_LABELS.cancel })).not.toBeInTheDocument()
  })
})
