import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RunProblem from '@/pages/run/components/RunProblem'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { errorMessage } from '@/shared/utils/api/errorMessage'
import { renderWithRouter } from '@support/renderWithRouter'

describe('RunProblem', () => {
  it('says the run does not exist, and links back to the documents', async () => {
    await renderWithRouter(<RunProblem error={null} onRetry={vi.fn()} />)
    expect(await screen.findByText(RUN_COPY.notFoundTitle)).toBeInTheDocument()
    expect(screen.getByText(RUN_COPY.notFoundText)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: RUN_COPY.backToDocuments })).toHaveAttribute('href', '/documents')
  })

  it('says why it could not load, and retries', async () => {
    const onRetry = vi.fn()
    const error = new Error('offline')
    await renderWithRouter(<RunProblem error={error} onRetry={onRetry} />)
    expect(await screen.findByText(RUN_COPY.loadFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: RUN_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
