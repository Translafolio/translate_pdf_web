import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UI_LABELS } from '@/shared/constants/uiLabels'
import Toast from '@/shared/components/ui/Toast'

describe('Toast', () => {
  it('shows a job card with its tone, text, actions and controls', async () => {
    const onDismiss = vi.fn()
    render(
      <Toast tone="progress" title="Book" description="Translating" actions={<button>Cancel</button>} controls={<button>Collapse</button>} onDismiss={onDismiss}>
        <span>details</span>
      </Toast>,
    )
    expect(screen.getByRole('heading', { name: 'Book' })).toBeInTheDocument()
    expect(screen.getByText('Translating')).toBeInTheDocument()
    expect(screen.getByText('details')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Collapse' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: UI_LABELS.dismiss }))
    expect(onDismiss).toHaveBeenCalled()
  })

  it('has an icon for each tone and can take its own', () => {
    const { container, rerender } = render(<Toast title="Plain" />)
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    for (const tone of ['success', 'danger', 'neutral'] as const) {
      rerender(<Toast title="Plain" tone={tone} />)
      expect(container.querySelector('svg')).toBeInTheDocument()
    }
    rerender(<Toast title="Plain" icon={<i data-testid="own" />} />)
    expect(screen.getByTestId('own')).toBeInTheDocument()
  })

  it('has controls without a dismiss button', () => {
    render(<Toast title="Plain" controls={<button>Collapse</button>} />)
    expect(screen.getByRole('button', { name: 'Collapse' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: UI_LABELS.dismiss })).not.toBeInTheDocument()
  })
})
