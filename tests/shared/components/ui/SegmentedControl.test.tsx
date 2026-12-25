import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SegmentedControl from '@/shared/components/ui/SegmentedControl'

describe('SegmentedControl', () => {
  const options = [
    { value: 'a', label: 'Alpha', icon: <i data-testid="icon" /> },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma', disabled: true },
  ]

  it('picks one of a few, and keeps the active one when it is clicked again', async () => {
    const onValueChange = vi.fn()
    render(<SegmentedControl label="Mode" options={options} value="a" onValueChange={onValueChange} className="x" />)
    expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Beta' }))
    expect(onValueChange).toHaveBeenCalledWith('b')
    await userEvent.click(screen.getByRole('radio', { name: 'Alpha' }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('radio', { name: 'Gamma' }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })
})
