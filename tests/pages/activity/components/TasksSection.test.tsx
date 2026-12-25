import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { completedRun, failedRun, makeFile, runningRun } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'
import TasksSection from '@/pages/activity/components/TasksSection'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'
import { validateActivitySearch } from '@/app/searchParams'

type History = Parameters<typeof TasksSection>[0]['history']
const history = (changes: Partial<History> = {}): History => ({
  runs: [runningRun(), completedRun(), failedRun()],
  complete: true,
  isPending: false,
  error: null,
  refetch: vi.fn(),
  ...changes,
})

const renderSection = (props: Partial<Parameters<typeof TasksSection>[0]> = {}, url = '/activity') => {
  mockGet({ '/files/{file_id}': (init) => makeFile({ id: init.params.path.file_id, name: `${init.params.path.file_id}.pdf` }) })
  return renderPage(<TasksSection history={history()} status={undefined} now={Date.parse('2026-06-10T12:00:00Z')} {...props} />, {
    path: '/activity',
    url,
    validateSearch: validateActivitySearch,
  })
}

describe('TasksSection', () => {
  it('lists the runs in a table', async () => {
    await renderSection()
    expect(await screen.findByRole('table', { name: ACTIVITY_COPY.tasksCaption })).toBeInTheDocument()
    expect(screen.queryByText(/Showing the newest/)).not.toBeInTheDocument()
  })

  it('shows a placeholder while loading', async () => {
    await renderSection({ history: history({ isPending: true, runs: undefined }) })
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says it could not load, and tries again', async () => {
    const refetch = vi.fn()
    await renderSection({ history: history({ error: new Error('x'), runs: undefined, refetch }) })
    expect(screen.getByText(ACTIVITY_COPY.failed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.retry }))
    expect(refetch).toHaveBeenCalledOnce()
  })

  it('says when there are no runs', async () => {
    await renderSection({ history: history({ runs: [] }) })
    expect(screen.getByText(ACTIVITY_COPY.empty)).toBeInTheDocument()
  })

  it('keeps the runs of the status asked for', async () => {
    await renderSection({ status: 'failed' }, '/activity?status=failed')
    expect(await screen.findByRole('link', { name: 'file-bad.pdf' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'file-live.pdf' })).not.toBeInTheDocument()
  })

  it('says when no run matches the status, and shows all', async () => {
    const { router } = await renderSection({ history: history({ runs: [completedRun()] }), status: 'failed' }, '/activity?status=failed')
    expect(screen.getByText(ACTIVITY_COPY.emptyFiltered)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.showAll }))
    expect(router.state.location.search).toEqual({})
  })

  it('says when it stopped short of the whole period', async () => {
    await renderSection({ history: history({ complete: false }) })
    expect(screen.getByText(ACTIVITY_COPY.partial(3))).toBeInTheDocument()
  })
})
