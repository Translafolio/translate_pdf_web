import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import WorkspaceProblem from '@/pages/workspace/components/WorkspaceProblem'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import { ApiError } from '@/shared/utils/api/ApiError'
import { errorMessage } from '@/shared/utils/api/errorMessage'
import { renderPage } from '@support/renderPage'

const show = async (error: Error) => {
  const onRetry = vi.fn()
  await renderPage(<WorkspaceProblem error={error} onRetry={onRetry} />, {
    path: '/documents/$fileId/view',
    url: '/documents/file-1/view',
  })
  return onRetry
}

describe('WorkspaceProblem', () => {
  it('says the document is not found, with a way back', async () => {
    await show(new ApiError(404, null, null))
    expect(screen.getByText(WORKSPACE_COPY.notFoundTitle)).toBeInTheDocument()
    expect(screen.getByText(WORKSPACE_COPY.notFoundText)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: WORKSPACE_COPY.backToDocuments })).toHaveAttribute('href', '/documents')
    expect(screen.queryByRole('button', { name: WORKSPACE_COPY.retry })).not.toBeInTheDocument()
  })

  it('says it could not load for any other API error, and tries again', async () => {
    const error = new ApiError(500, null, null)
    const onRetry = await show(error)
    expect(screen.getByText(WORKSPACE_COPY.loadFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(WORKSPACE_COPY.notFoundTitle)).not.toBeInTheDocument()
  })

  it('says it could not load for an error that is not the API’s', async () => {
    await show(new TypeError('Failed to fetch'))
    expect(screen.getByText(WORKSPACE_COPY.loadFailed)).toBeInTheDocument()
  })
})
