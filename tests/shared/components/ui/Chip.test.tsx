import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Chip from '@/shared/components/ui/Chip'

describe('Chip', () => {
  it('shows a chip with a dot and an icon', () => {
    const { container, rerender } = render(<Chip dot icon={<i data-testid="icon" />} size="sm" shape="square" tone="success" className="x">Done</Chip>)
    expect(container).toHaveTextContent('Done')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    rerender(<Chip>Plain</Chip>)
    expect(container).toHaveTextContent('Plain')
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(0)
  })
})
