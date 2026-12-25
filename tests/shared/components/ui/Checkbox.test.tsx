import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Checkbox from '@/shared/components/ui/Checkbox'

describe('Checkbox', () => {
  it('checks a box, with a description when there is one', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<Checkbox label="Agree" description="Terms" onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Agree' }))
    expect(onChange).toHaveBeenCalled()
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Terms')
    rerender(<Checkbox label="Agree" id="c" className="x" />)
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby')
    expect(screen.getByRole('checkbox')).toHaveAttribute('id', 'c')
  })
})
