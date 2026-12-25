import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import RecentDocuments from '@/pages/dashboard/components/RecentDocuments'
import { DASHBOARD_COPY } from '@/pages/dashboard/constants/dashboardCopy'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <span data-testid="thumbnail" /> }))

describe('RecentDocuments', () => {
  it('shows each file as a card with its thumbnail, status and name', async () => {
    mockGet()
    const files = [makeFile({ id: 'a', name: 'alpha.pdf' }), makeFile({ id: 'b', name: 'beta.pdf' })]
    await renderWithRouter(<RecentDocuments files={files} />)
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(2)
    expect(within(cards[0]).getByRole('link', { name: 'alpha.pdf' })).toHaveAttribute('href', '/documents/a')
    expect(within(cards[0]).getByTestId('thumbnail')).toBeInTheDocument()
    expect(within(cards[0]).getByText('Original')).toBeInTheDocument()
    expect(within(cards[1]).getByRole('link', { name: 'beta.pdf' })).toBeInTheDocument()
  })

  it('links to all the documents', async () => {
    mockGet()
    await renderWithRouter(<RecentDocuments files={[makeFile()]} />)
    expect(screen.getByRole('link', { name: DASHBOARD_COPY.viewAll })).toHaveAttribute('href', '/documents')
  })
})
