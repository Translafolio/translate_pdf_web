import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Toast from '@/shared/components/ui/Toast'
import ToastRegion from '@/shared/components/ui/ToastRegion'

describe('ToastRegion', () => {
  it('lists toasts in a named region, and announces what it is told', () => {
    render(
      <ToastRegion label="Notifications" announcement="Done">
        <Toast title="One" />
        <Toast title="Two" />
      </ToastRegion>,
    )
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(within(region).getAllByRole('listitem')).toHaveLength(2)
    expect(within(region).getByRole('status')).toHaveTextContent('Done')
  })
})
