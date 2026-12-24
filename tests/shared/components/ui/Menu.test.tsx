import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Menu from '@/shared/components/ui/Menu'

describe('Menu', () => {
  it('opens from its trigger and runs the chosen item', async () => {
    const onSelect = vi.fn()
    const onOther = vi.fn()
    render(
      <Menu
        trigger={<button>More</button>}
        heading={<span>jose@example.com</span>}
        items={[
          { id: 'a', label: 'Rename', icon: <i data-testid="icon" />, onSelect },
          { id: 'b', label: 'Delete', tone: 'danger', separatorBefore: true, onSelect: onOther },
          { id: 'c', label: 'Locked', disabled: true, onSelect: onOther },
        ]}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('menu')).toHaveTextContent('jose@example.com')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-tone', 'danger')
    expect(screen.getByRole('menuitem', { name: 'Locked' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onOther).not.toHaveBeenCalled()
  })

  it('needs no heading, and aligns at the start when asked', async () => {
    render(<Menu trigger={<button>More</button>} align="start" items={[{ id: 'a', label: 'Open', onSelect: vi.fn() }]} />)
    await userEvent.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveAttribute('data-tone', 'default')
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  })
})
