import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import DashboardLibrary, { type DashboardLibraryProps } from '@/pages/dashboard/components/DashboardLibrary'
import { DASHBOARD_COPY } from '@/pages/dashboard/constants/dashboardCopy'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <span data-testid="thumbnail" /> }))

const files = (count: number) => Array.from({ length: count }, (_, index) => makeFile({ id: `file-${index}`, name: `doc-${index}.pdf` }))
const open = (props: Partial<DashboardLibraryProps> = {}) => {
  mockGet()
  return renderWithRouter(<DashboardLibrary files={files(3)} isPending={false} error={null} onRetry={vi.fn()} {...props} />)
}

beforeEach(() => useDroppedPdf.getState().setFile(null))

describe('DashboardLibrary', () => {
  it('shows the newest documents as cards and as a table', async () => {
    await open()
    const recent = screen.getByRole('heading', { name: DASHBOARD_COPY.recent }).closest('section') as HTMLElement
    expect(within(recent).getAllByRole('article')).toHaveLength(3)
    expect(screen.getByRole('table', { name: DASHBOARD_COPY.allDocuments })).toBeInTheDocument()
  })

  it('caps the cards at six and the table at eight', async () => {
    await open({ files: files(12) })
    const recent = screen.getByRole('heading', { name: DASHBOARD_COPY.recent }).closest('section') as HTMLElement
    expect(within(recent).getAllByRole('article')).toHaveLength(6)
    expect(within(screen.getByRole('table', { name: DASHBOARD_COPY.allDocuments })).getAllByRole('row')).toHaveLength(9)
  })

  it('shows placeholders while the documents load', async () => {
    await open({ files: undefined, isPending: true })
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    const onRetry = vi.fn()
    await open({ files: undefined, error: new Error('x'), onRetry })
    expect(screen.getByText(DASHBOARD_COPY.loadFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DASHBOARD_COPY.retry }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('invites a first PDF when there are no documents, and opens translate with one', async () => {
    const { router } = await open({ files: [] })
    expect(screen.getByText(DASHBOARD_COPY.emptyTitle)).toBeInTheDocument()
    const file = new File(['x'], 'first.pdf', { type: 'application/pdf' })
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, file)
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(useDroppedPdf.getState().file).toBe(file)
  })
})
