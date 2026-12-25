import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StepSlider from '@/shared/components/ui/StepSlider'

describe('StepSlider', () => {
  const options = [{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]

  it('moves between the named steps with the keyboard', async () => {
    const onValueChange = vi.fn()
    render(<StepSlider label="Quality" options={options} value="medium" onValueChange={onValueChange} hint="Higher is slower" className="x" />)
    const thumb = screen.getByRole('slider', { name: 'Quality' })
    expect(thumb).toHaveAttribute('aria-valuetext', 'Medium')
    expect(thumb).toHaveAccessibleDescription('Higher is slower')
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledWith('high')
    await userEvent.keyboard('{ArrowLeft}')
    expect(onValueChange).toHaveBeenLastCalledWith('low')
  })

  it('starts at the lowest step when the value is not one of them, and can be disabled', () => {
    render(<StepSlider label="Quality" options={options} value={'other' as 'low'} onValueChange={vi.fn()} disabled />)
    const thumb = screen.getByRole('slider', { name: 'Quality' })
    expect(thumb).toHaveAttribute('aria-valuetext', 'Low')
    expect(thumb).not.toHaveAttribute('aria-describedby')
    expect(thumb).toHaveAttribute('data-disabled')
  })
})
