import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import OverviewProblem from '@/pages/document/components/OverviewProblem'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { errorMessage } from '@/shared/utils/api/errorMessage'
import { renderWithRouter } from '@support/renderWithRouter'

describe('OverviewProblem', () => {
  it('says the document does not exist, and links back to the list', async () => {
    await renderWithRouter(<OverviewProblem error={new Error('x')} notFound onRetry={vi.fn()} />)
    expect(await screen.findByText(OVERVIEW_COPY.notFoundTitle)).toBeInTheDocument()
    expect(screen.getByText(OVERVIEW_COPY.notFoundText)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.backToDocuments })).toHaveAttribute('href', '/documents')
  })

  it('says why it could not load, and retries', async () => {
    const onRetry = vi.fn()
    const error = new Error('offline')
    await renderWithRouter(<OverviewProblem error={error} notFound={false} onRetry={onRetry} />)
    expect(await screen.findByText(OVERVIEW_COPY.loadFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
