import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { completedRun, failedRun, makeFile, runningRun } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import TasksTable from '@/pages/activity/components/TasksTable'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

const NOW = Date.parse('2026-06-10T12:00:00Z')
const names: Record<string, string> = { 'file-live': 'live.pdf', 'file-done': 'done.pdf', 'file-bad': 'bad.pdf' }

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: NOW })
  mockGet({
    '/files/{file_id}': (init) =>
      init.params.path.file_id in names ? makeFile({ id: init.params.path.file_id, name: names[init.params.path.file_id] }) : new Failure(404, 'not_found'),
  })
})
afterEach(() => vi.useRealTimers())

const renderTable = (runs = [runningRun(), completedRun(), failedRun()]) =>
  renderWithRouter(<TasksTable runs={runs} now={NOW} onCanceled={vi.fn()} />)
const rowOf = (name: string) => screen.getByRole('row', { name: new RegExp(name) })

describe('TasksTable', () => {
  it('lists each run with its file, status, duration, pages and tracking', async () => {
    await renderTable()
    expect(await screen.findByRole('link', { name: 'live.pdf' })).toHaveAttribute('href', '/documents/file-live')
    expect(within(rowOf('done.pdf')).getByText('5 min')).toBeInTheDocument()
    expect(within(rowOf('done.pdf')).getByText('8/8')).toBeInTheDocument()
    expect(within(rowOf('live.pdf')).getByText('2/4')).toBeInTheDocument()
    expect(within(rowOf('live.pdf')).getByRole('link', { name: ACTIVITY_COPY.detailsOf('live.pdf') })).toHaveAttribute('href', '/documents/file-live/runs/run-live')
    expect(within(rowOf('done.pdf')).getByText('—')).toBeInTheDocument()
  })

  it('counts a running task up to now, and says a queued one has not started', async () => {
    await renderTable()
    await screen.findByRole('link', { name: 'live.pdf' })
    expect(within(rowOf('live.pdf')).getByText('30 min')).toBeInTheDocument()
    expect(within(rowOf('bad.pdf')).getByText(ACTIVITY_COPY.notStarted)).toBeInTheDocument()
  })

  it('shows only the pages done when the total is not known', async () => {
    await renderTable([runningRun({ steps: [] })])
    expect(await screen.findByRole('link', { name: 'live.pdf' })).toBeInTheDocument()
    expect(within(rowOf('live.pdf')).getAllByText('0').length).toBeGreaterThan(0)
    expect(within(rowOf('live.pdf')).queryByText(/\//)).not.toBeInTheDocument()
  })

  it('names a run of a deleted document without links, and cannot retry it', async () => {
    await renderTable([failedRun({ file_id: 'file-gone' })])
    expect(await screen.findByText(ACTIVITY_COPY.unknownFile)).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('offers to retry a failed run of a document that is there', async () => {
    await renderTable()
    await screen.findByRole('link', { name: 'bad.pdf' })
    expect(within(rowOf('bad.pdf')).getByRole('button')).toBeInTheDocument()
  })
})
