import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProgressRing from '@/shared/components/ui/ProgressRing'

describe('ProgressRing', () => {
  it('shows a ring clamped between 0 and 100', () => {
    const { rerender } = render(<ProgressRing value={0.456} label="Upload">46%</ProgressRing>)
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuenow', '46')
    expect(screen.getByText('46%')).toBeInTheDocument()
    rerender(<ProgressRing value={7} label="Upload" size={20} strokeWidth={2} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    rerender(<ProgressRing value={-3} label="Upload" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })
})
