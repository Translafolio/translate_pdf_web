import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { completedRun, failedRun, makeFile, makeTokenUsage, runningRun } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'
import { validateActivitySearch } from '@/app/searchParams'
import ActivityPage from '@/pages/activity/ActivityPage'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'
import { useJobs } from '@/shared/stores/useJobs'
import { notificationsSeen } from '@/shared/utils/storage/notificationsSeen'

const page = (items: unknown[]) => ({ items, next_cursor: null })

const open = (url = '/activity', runs: unknown[] = [runningRun(), completedRun(), failedRun()]) => {
  mockGet({
    '/runs': page(runs),
    '/users/me/token-usage': [makeTokenUsage()],
    '/files/{file_id}': (init) => makeFile({ id: init.params.path.file_id, name: `${init.params.path.file_id}.pdf` }),
  })
  return renderPage(<ActivityPage />, { path: '/activity', url, validateSearch: validateActivitySearch })
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-06-10T12:00:00Z') })
  useJobs.getState().reset()
})
afterEach(() => vi.useRealTimers())

describe('ActivityPage', () => {
  it('shows the tasks, the charts and the token usage', async () => {
    await open()
    expect(screen.getByRole('heading', { level: 1, name: ACTIVITY_COPY.title })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'file-live.pdf' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.notificationHistory })).toBeInTheDocument()
    expect(await screen.findAllByRole('link', { name: 'file-done.pdf' })).toHaveLength(2)
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.pagesPerDay })).toBeInTheDocument()
    expect(await screen.findByText(/tokens in total/)).toBeInTheDocument()
  })

  it('keeps notification history after the bell has been cleared', async () => {
    notificationsSeen.set('cleared.user-1', Date.parse('2030-01-01T00:00:00Z'))
    await open()
    expect(await screen.findByRole('heading', { name: ACTIVITY_COPY.notificationHistory })).toBeInTheDocument()
    expect(await screen.findAllByRole('link', { name: 'file-done.pdf' })).toHaveLength(2)
  })

  it('draws no charts before the runs are loaded', async () => {
    await open('/activity', [])
    expect(await screen.findByText(ACTIVITY_COPY.empty)).toBeInTheDocument()
    expect(screen.getByText(ACTIVITY_COPY.notificationHistoryEmpty)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.pagesPerDay })).toBeInTheDocument()
  })

  it('filters by status through the address', async () => {
    const { router } = await open()
    await screen.findByRole('link', { name: 'file-live.pdf' })
    await userEvent.click(screen.getByRole('radio', { name: ACTIVITY_COPY.filters.failed }))
    await waitFor(() => expect(router.state.location.search).toEqual({ status: 'failed' }))
    expect(screen.queryByRole('link', { name: 'file-live.pdf' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: ACTIVITY_COPY.filters.running }))
    await waitFor(() => expect(router.state.location.search).toEqual({ status: 'running' }))
    await userEvent.click(screen.getByRole('radio', { name: ACTIVITY_COPY.filters.all }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
    expect(await screen.findByRole('link', { name: 'file-bad.pdf' })).toBeInTheDocument()
  })

  it('starts on the status in the address', async () => {
    await open('/activity?status=failed')
    expect(screen.getByRole('radio', { name: ACTIVITY_COPY.filters.failed })).toBeChecked()
  })
})
