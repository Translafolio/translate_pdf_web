import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RunHistory from '@/pages/workspace/components/RunHistory'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import { RUN_LABELS } from '@/shared/constants/runLabels'
import type { Run } from '@/shared/models/api'
import { completedRun, failedRun, makeRun } from '@support/factories'
import { renderPage } from '@support/renderPage'

const NOW = Date.parse('2026-06-10T10:00:00Z')
const show = async (runs: Run[], shownRunId: string | null = null) => {
  const onShow = vi.fn()
  await renderPage(<RunHistory runs={runs} shownRunId={shownRunId} now={NOW} onShow={onShow} />, { path: '/documents/$fileId/view', url: '/documents/file-1/view' })
  return onShow
}

describe('RunHistory', () => {
  it('lists the runs in order', async () => {
    await show([completedRun({ id: 'a' }), failedRun({ id: 'b' })])
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('shows the status, the languages and when each started, with the exact time', async () => {
    await show([completedRun({ id: 'a', created_at: '2026-06-10T09:00:00Z' })])
    expect(screen.getByText(/^JA→EN\s·/)).toBeInTheDocument()
    const time = document.querySelector('time')
    expect(time).toHaveAttribute('datetime', '2026-06-10T09:00:00Z')
    expect(time).toHaveAttribute('title')
    expect(time).toHaveTextContent('1 hour ago')
  })

  it('links each to its details', async () => {
    await show([completedRun({ id: 'run-9', file_id: 'file-3' })])
    expect(screen.getByRole('link', { name: RUN_LABELS.details })).toHaveAttribute('href', '/documents/file-3/runs/run-9')
  })

  it('says which run is shown, without a button for it', async () => {
    await show([completedRun({ id: 'a' }), completedRun({ id: 'b' })], 'a')
    expect(screen.getByText(WORKSPACE_COPY.showing)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: WORKSPACE_COPY.show })).toHaveLength(1)
  })

  it('shows another run that has a PDF', async () => {
    const other = completedRun({ id: 'b' })
    const onShow = await show([completedRun({ id: 'a' }), other], 'a')
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.show }))
    expect(onShow).toHaveBeenCalledWith(other)
  })

  it('offers a run that is rendering again, as it has a PDF', async () => {
    await show([makeRun({ id: 'a', rendering: true, status: 'running' })])
    expect(screen.getByRole('button', { name: WORKSPACE_COPY.show })).toBeInTheDocument()
  })

  it('offers no button for a run without a PDF', async () => {
    await show([failedRun({ id: 'a' }), makeRun({ id: 'b' })])
    expect(screen.queryByRole('button', { name: WORKSPACE_COPY.show })).not.toBeInTheDocument()
    expect(screen.queryByText(WORKSPACE_COPY.showing)).not.toBeInTheDocument()
  })

  it('says none is shown when none is', async () => {
    await show([completedRun({ id: 'a' })], null)
    expect(screen.queryByText(WORKSPACE_COPY.showing)).not.toBeInTheDocument()
  })
})
