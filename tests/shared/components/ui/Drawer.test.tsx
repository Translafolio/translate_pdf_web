import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Drawer from '@/shared/components/ui/Drawer'

describe('Drawer', () => {
  it('opens a drawer on either side', async () => {
    const { rerender } = render(
      <Drawer title="Context" description="More" footer={<p>foot</p>} trigger={<button>Open</button>}>
        body
      </Drawer>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog', { name: 'Context' })).toHaveAttribute('data-side', 'right')
    expect(screen.getByText('foot')).toBeInTheDocument()
    rerender(
      <Drawer title="Context" side="left" open onOpenChange={() => undefined}>
        body
      </Drawer>,
    )
    expect(screen.getByRole('dialog', { name: 'Context' })).toHaveAttribute('data-side', 'left')
  })
})
