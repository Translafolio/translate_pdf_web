import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { ACTIVITY_LABELS } from '@/shared/constants/activityLabels'
import ActivityList from '@/shared/components/activity/ActivityList'

describe('ActivityList', () => {
  const fileGet = (names: Record<string, string>) =>
    spyApi('GET').mockImplementation((_path, init) => {
      const name = names[init.params.path.file_id]
      return name ? apiOk({ id: init.params.path.file_id, name }) : Promise.resolve({ error: { code: 'not_found', status: 404, title: 'x' }, response: new Response(null, { status: 404 }) })
    })

  it('links each run to its document and to the run, with when it happened', async () => {
    fileGet({ 'file-1': 'book.pdf' })
    const onNavigate = vi.fn()
    const run = makeRun({ status: 'completed', finished_at: '2026-06-01T10:05:00Z' })
    await renderWithRouter(<ActivityList runs={[run]} onNavigate={onNavigate} />)
    const document = await screen.findByRole('link', { name: 'book.pdf' })
    expect(document).toHaveAttribute('href', '/documents/file-1')
    const summary = screen.getByRole('link', { name: new RegExp(ACTIVITY_LABELS.completed) })
    expect(summary).toHaveAttribute('href', '/documents/file-1/runs/run-1')
    expect(document.closest('li')?.querySelector('time')).toHaveAttribute('datetime', '2026-06-01T10:05:00Z')
    await userEvent.click(document)
    expect(onNavigate).toHaveBeenCalled()
  })

  it('does not link a run whose document is gone', async () => {
    fileGet({})
    await renderWithRouter(<ActivityList runs={[makeRun({ status: 'canceled' }), makeRun({ id: 'run-2', status: 'running' })]} />)
    await waitFor(() => expect(screen.getAllByText(ACTIVITY_LABELS.unknownFile)).toHaveLength(2))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText(ACTIVITY_LABELS.canceled)).toBeInTheDocument()
  })

  it('shows every tone of run', async () => {
    fileGet({ 'file-1': 'book.pdf' })
    const runs = [makeRun({ id: 'a', status: 'failed' }), makeRun({ id: 'b', status: 'queued' }), makeRun({ id: 'c', status: 'completed' })]
    const { container } = await renderWithRouter(<ActivityList runs={runs} />)
    await screen.findAllByRole('link', { name: 'book.pdf' })
    expect(container.querySelectorAll('li')).toHaveLength(3)
  })
})
