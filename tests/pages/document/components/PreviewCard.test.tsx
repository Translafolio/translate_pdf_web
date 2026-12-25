import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PreviewCard from '@/pages/document/components/PreviewCard'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <span data-testid="thumbnail" /> }))

describe('PreviewCard', () => {
  it('shows the first page, and a way into the viewer', async () => {
    await renderWithRouter(<PreviewCard file={makeFile({ id: 'file-1' })} />)
    expect(await screen.findByLabelText(OVERVIEW_COPY.preview)).toBeInTheDocument()
    expect(screen.getByTestId('thumbnail')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.openViewer })).toHaveAttribute('href', '/documents/file-1/view')
  })
})
