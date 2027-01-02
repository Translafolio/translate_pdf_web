import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import WorkspaceAlerts from '@/pages/workspace/components/WorkspaceAlerts'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import { errorMessage } from '@/shared/utils/api/errorMessage'

const show = (changes: Partial<Parameters<typeof WorkspaceAlerts>[0]> = {}) => {
  const onRetryOpen = vi.fn()
  const { container } = render(
    <WorkspaceAlerts downloadError={null} openError={null} onRetryOpen={onRetryOpen} rendering={false} {...changes} />,
  )
  return { onRetryOpen, container }
}

describe('WorkspaceAlerts', () => {
  it('shows nothing when all is well', () => {
    expect(show().container).toBeEmptyDOMElement()
  })

  it('says a download failed, and why', () => {
    show({ downloadError: 'The file is gone.' })
    expect(screen.getByText(WORKSPACE_COPY.downloadFailed)).toBeInTheDocument()
    expect(screen.getByText('The file is gone.')).toBeInTheDocument()
  })

  it('says opening the PDF failed, and why, and tries again', async () => {
    const error = new Error('offline')
    const { onRetryOpen } = show({ openError: error })
    expect(screen.getByText(WORKSPACE_COPY.openFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.retry }))
    expect(onRetryOpen).toHaveBeenCalledTimes(1)
  })

  it('says the previous version shows while pages render again', () => {
    show({ rendering: true })
    expect(screen.getByText(WORKSPACE_COPY.rendering)).toBeInTheDocument()
  })

  it('says all of it at once', () => {
    show({ downloadError: 'x', openError: new Error('y'), rendering: true })
    expect(screen.getByText(WORKSPACE_COPY.downloadFailed)).toBeInTheDocument()
    expect(screen.getByText(WORKSPACE_COPY.openFailed)).toBeInTheDocument()
    expect(screen.getByText(WORKSPACE_COPY.rendering)).toBeInTheDocument()
  })
})
