import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Switch from '@/shared/components/ui/Switch'

describe('Switch', () => {
  it('flips a switch, with a description when there is one', async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(<Switch label="Notify" description="By email" checked={false} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch', { name: 'Notify' }))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole('switch')).toHaveAccessibleDescription('By email')
    rerender(<Switch label="Notify" checked disabled className="x" onCheckedChange={onCheckedChange} />)
    expect(screen.getByRole('switch')).toBeChecked()
    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-describedby')
  })
})
