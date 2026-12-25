import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { Failure, mockGet, type Answer } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import ActivityFeed from '@/pages/dashboard/components/ActivityFeed'
import { DASHBOARD_COPY } from '@/pages/dashboard/constants/dashboardCopy'

const recentRun = makeRun({ id: 'run-1', file_id: 'file-0', status: 'completed', finished_at: '2026-06-09T10:05:00Z', created_at: '2026-06-09T10:00:00Z' })
const open = (runs: Answer = { items: [recentRun], next_cursor: null }, period: 'week' | 'month' = 'week') => {
  mockGet({ '/runs': runs, '/files/{file_id}': makeFile({ id: 'file-0', name: 'doc-0.pdf' }) })
  return renderWithRouter(<ActivityFeed period={period} />)
}

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(2026, 5, 10, 9) }))
afterEach(() => vi.useRealTimers())

describe('ActivityFeed', () => {
  it('lists the recent runs, with a link to all the activity', async () => {
    await open()
    expect(await screen.findByRole('list')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: DASHBOARD_COPY.viewAll })).toHaveAttribute('href', '/activity')
  })

  it('lists no more than six', async () => {
    const runs = Array.from({ length: 9 }, (_, index) => makeRun({ id: `run-${index}`, file_id: 'file-0', status: 'completed', finished_at: '2026-06-09T10:05:00Z' }))
    await open({ items: runs, next_cursor: null })
    expect(within(await screen.findByRole('list')).getAllByRole('listitem')).toHaveLength(6)
  })

  it('leaves out the runs of an earlier period', async () => {
    await open({ items: [makeRun({ id: 'old', created_at: '2026-05-01T00:00:00Z' })], next_cursor: null })
    expect(await screen.findByText(DASHBOARD_COPY.noActivityTitle)).toBeInTheDocument()
  })

  it('says when nothing happened', async () => {
    await open({ items: [], next_cursor: null })
    expect(await screen.findByText(DASHBOARD_COPY.noActivityTitle)).toBeInTheDocument()
  })

  it('shows placeholders while it loads', async () => {
    await open(() => new Promise(() => undefined))
    expect(document.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThan(0)
  })

  it('says it could not load, and retries', async () => {
    await open(new Failure(500))
    expect(await screen.findByText(DASHBOARD_COPY.activityFailed)).toBeInTheDocument()
    mockGet({ '/runs': { items: [recentRun], next_cursor: null }, '/files/{file_id}': makeFile({ id: 'file-0' }) })
    await userEvent.click(screen.getByRole('button', { name: DASHBOARD_COPY.retry }))
    await waitFor(() => expect(screen.queryByText(DASHBOARD_COPY.activityFailed)).not.toBeInTheDocument())
  })
})
