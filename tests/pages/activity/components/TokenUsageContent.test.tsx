import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeTokenUsage } from '@support/factories'
import TokenUsageContent from '@/pages/activity/components/TokenUsageContent'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

describe('TokenUsageContent', () => {
  it('shows placeholders while loading', () => {
    render(<TokenUsageContent usage={undefined} isPending error={null} onRetry={vi.fn()} />)
    expect(screen.getByLabelText(ACTIVITY_COPY.tokenUsage, { selector: '[aria-busy]' })).toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    const onRetry = vi.fn()
    render(<TokenUsageContent usage={undefined} isPending={false} error={new Error('x')} onRetry={onRetry} />)
    expect(screen.getByText(ACTIVITY_COPY.tokenFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.retry }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('says when no model was used', () => {
    render(<TokenUsageContent usage={[]} isPending={false} error={null} onRetry={vi.fn()} />)
    expect(screen.getByText(ACTIVITY_COPY.tokenEmpty(30))).toBeInTheDocument()
  })

  it('shows the usage as a table', () => {
    render(<TokenUsageContent usage={[makeTokenUsage()]} isPending={false} error={null} onRetry={vi.fn()} />)
    expect(screen.getByRole('table', { name: ACTIVITY_COPY.tokenUsage })).toBeInTheDocument()
    expect(screen.queryByText(/model calls/)).not.toBeInTheDocument()
  })

  it('notes the calls whose tokens were not reported', () => {
    render(<TokenUsageContent usage={[makeTokenUsage({ unreported_calls: 2 })]} isPending={false} error={null} onRetry={vi.fn()} />)
    expect(screen.getByText(/2 of 3/)).toBeInTheDocument()
  })
})
