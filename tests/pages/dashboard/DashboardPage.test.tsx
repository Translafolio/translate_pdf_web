import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun, makeStorageUsage } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'
import { validateDashboardSearch } from '@/app/searchParams'
import { DASHBOARD_COPY } from '@/pages/dashboard/constants/dashboardCopy'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import { useJobs } from '@/shared/stores/useJobs'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <span data-testid="thumbnail" /> }))

const files = (count: number) => Array.from({ length: count }, (_, index) => makeFile({ id: `file-${index}`, name: `doc-${index}.pdf` }))
const open = (routes: Parameters<typeof mockGet>[0] = {}, url = '/') => {
  mockGet({
    '/files': { items: files(3), next_cursor: null },
    '/users/me/usage': makeStorageUsage(),
    '/runs': { items: [makeRun({ status: 'completed', finished_at: '2026-06-09T10:05:00Z' })], next_cursor: null },
    '/files/{file_id}': makeFile(),
    ...routes,
  })
  return renderPage(<DashboardPage />, { path: '/', url, validateSearch: validateDashboardSearch })
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(2026, 5, 10, 9) })
  useJobs.getState().reset()
})
afterEach(() => vi.useRealTimers())

describe('DashboardPage', () => {
  it('greets the user by name', async () => {
    await open()
    expect(await screen.findByRole('heading', { level: 1, name: 'Good morning, jose!' })).toBeInTheDocument()
  })

  it('shows a placeholder for the greeting until the user loads', async () => {
    await open({ '/users/me': () => new Promise(() => undefined) })
    expect(await screen.findByText(DASHBOARD_COPY.quickActions)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('greets without a name when the user could not load', async () => {
    await open({ '/users/me': new Failure(500) })
    expect(await screen.findByRole('heading', { level: 1, name: 'Good morning!' })).toBeInTheDocument()
  })

  it('has the quick actions, the library, the activity and the storage', async () => {
    await open()
    expect(await screen.findByRole('table', { name: DASHBOARD_COPY.allDocuments })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: DASHBOARD_COPY.quickActions })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: DASHBOARD_COPY.activity })).toBeInTheDocument()
    expect(await screen.findByText('of 100 MB · 3 files')).toBeInTheDocument()
  })

  it('leaves out the storage when there are no documents', async () => {
    await open({ '/files': { items: [], next_cursor: null } })
    expect(await screen.findByText(DASHBOARD_COPY.emptyTitle)).toBeInTheDocument()
    expect(screen.queryByText(DASHBOARD_COPY.storage)).not.toBeInTheDocument()
  })

  it('tries the documents again', async () => {
    await open({ '/files': new Failure(500) })
    expect(await screen.findByText(DASHBOARD_COPY.loadFailed)).toBeInTheDocument()
    mockGet({ '/files': { items: files(3), next_cursor: null } })
    await userEvent.click(screen.getByRole('button', { name: DASHBOARD_COPY.retry }))
    expect(await screen.findByRole('table', { name: DASHBOARD_COPY.allDocuments })).toBeInTheDocument()
  })

  it('keeps the week or the month in the address, leaving out the default', async () => {
    const { router } = await open()
    await screen.findByRole('heading', { level: 1 })
    await userEvent.click(screen.getByRole('combobox', { name: DASHBOARD_COPY.period }))
    await userEvent.click(await screen.findByRole('option', { name: 'This month' }))
    await waitFor(() => expect(router.state.location.search).toEqual({ period: 'month' }))
    await userEvent.click(screen.getByRole('combobox', { name: DASHBOARD_COPY.period }))
    await userEvent.click(await screen.findByRole('option', { name: 'This week' }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('starts on the period in the address', async () => {
    await open({}, '/?period=month')
    expect(await screen.findByRole('combobox', { name: DASHBOARD_COPY.period })).toHaveTextContent('This month')
  })
})
