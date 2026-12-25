import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UI_LABELS } from '@/shared/constants/uiLabels'
import Dialog from '@/shared/components/ui/Dialog'

describe('Dialog', () => {
  it('opens a dialog from its trigger, and closes it', async () => {
    render(
      <Dialog title="Rename" description="Pick a name" footer={<button>Save</button>} trigger={<button>Open</button>}>
        body
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = screen.getByRole('dialog', { name: 'Rename' })
    expect(dialog).toHaveAccessibleDescription('Pick a name')
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: UI_LABELS.close }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('is controlled without a trigger, and says when focus may move on', async () => {
    const onOpenChange = vi.fn()
    const onClosed = vi.fn()
    const { rerender } = render(
      <Dialog title="Plain" open onOpenChange={onOpenChange} onClosed={onClosed} size="lg">
        body
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Plain' })
    expect(dialog).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(
      <Dialog title="Plain" open={false} onOpenChange={onOpenChange} onClosed={onClosed}>
        body
      </Dialog>,
    )
    await waitFor(() => expect(onClosed).toHaveBeenCalled())
  })
})
