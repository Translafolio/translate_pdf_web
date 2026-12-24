import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Popover from '@/shared/components/ui/Popover'

describe('Popover', () => {
  it('opens a popover from its trigger', async () => {
    const onOpenChange = vi.fn()
    render(
      <Popover trigger={<button>Info</button>} label="Details" side="top" align="start" className="x" onOpenChange={onOpenChange}>
        content
      </Popover>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Info' }))
    expect(screen.getByRole('dialog', { name: 'Details' })).toHaveTextContent('content')
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })
})
