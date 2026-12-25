import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StepProgress, { type ProgressStep } from '@/shared/components/ui/StepProgress'

describe('StepProgress', () => {
  it('shows a bar per step, with what is known about its size', () => {
    const steps: ProgressStep[] = [
      { id: 'ocr', label: 'OCR', status: 'completed', completed: 4, cached: 1, total: 4 },
      { id: 'tr', label: 'Translation', status: 'running', completed: 9, cached: 0, total: 4 },
      { id: 'ren', label: 'Rendering', status: 'pending', completed: 0, cached: 0, total: null },
    ]
    render(<StepProgress steps={steps} className="x" />)
    const bars = screen.getAllByRole('progressbar')
    expect(bars.map((bar) => bar.getAttribute('aria-valuetext'))).toEqual(['4 of 4', '9 of 4', 'pending'])
    expect(bars[0]).toHaveAttribute('aria-valuenow', '4')
    expect(bars[2]).not.toHaveAttribute('aria-valuenow')
    expect(bars[2]).not.toHaveAttribute('aria-valuemax')
    expect(bars[1].lastElementChild).toHaveStyle({ width: '100%' })
    expect(bars[2].lastElementChild).toHaveStyle({ width: '0%' })
    expect(screen.getByText('4/4')).toBeInTheDocument()
  })
})
