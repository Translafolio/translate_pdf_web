import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ExtractionProblem from '@/pages/tools/ocr/components/ExtractionProblem'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { ApiError } from '@/shared/utils/api/ApiError'
import { errorMessage } from '@/shared/utils/api/errorMessage'
import { renderPage } from '@support/renderPage'

const show = (error: Error) => {
  const onRetry = vi.fn()
  return renderPage(<ExtractionProblem error={error} onRetry={onRetry} />, { path: '/tools/ocr/ext-1' }).then(() => onRetry)
}

describe('ExtractionProblem', () => {
  it.each([404, 422])('says an extraction is not found for a %s, with a way back', async (status) => {
    await show(new ApiError(status, null, null))
    expect(screen.getByText(EXTRACTION_COPY.notFoundTitle)).toBeInTheDocument()
    expect(screen.getByText(EXTRACTION_COPY.notFoundText)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.backToOcr })).toHaveAttribute('href', '/tools/ocr')
    expect(screen.queryByRole('button', { name: EXTRACTION_COPY.retry })).not.toBeInTheDocument()
  })

  it('says it could not load for any other API error, and tries again', async () => {
    const error = new ApiError(500, null, null)
    const onRetry = await show(error)
    expect(screen.getByText(EXTRACTION_COPY.loadFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(EXTRACTION_COPY.notFoundTitle)).not.toBeInTheDocument()
  })

  it('says it could not load for an error that is not the API’s', async () => {
    await show(new TypeError('Failed to fetch'))
    expect(screen.getByText(EXTRACTION_COPY.loadFailed)).toBeInTheDocument()
  })
})
