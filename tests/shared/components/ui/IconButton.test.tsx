import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import IconButton from '@/shared/components/ui/IconButton'

describe('IconButton', () => {
  it('is named by its label', async () => {
    const onClick = vi.fn()
    render(<IconButton label="Delete" icon={<i data-testid="icon" />} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onClick).toHaveBeenCalled()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })
})
