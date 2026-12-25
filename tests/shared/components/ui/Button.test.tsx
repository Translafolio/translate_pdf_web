import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from '@/shared/components/ui/Button'

describe('Button', () => {
  it('is a plain button that does not submit', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('shows icons around the label', () => {
    render(<Button leadingIcon={<i data-testid="lead" />} trailingIcon={<i data-testid="trail" />}>Go</Button>)
    expect(screen.getByTestId('lead')).toBeInTheDocument()
    expect(screen.getByTestId('trail')).toBeInTheDocument()
  })

  it('blocks clicks while loading and drops the leading icon for the spinner', async () => {
    const onClick = vi.fn()
    render(<Button loading leadingIcon={<i data-testid="lead" />} onClick={onClick}>Go</Button>)
    const button = screen.getByRole('button', { name: 'Go' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByTestId('lead')).not.toBeInTheDocument()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('can be disabled and sent as a submit', () => {
    render(<Button disabled type="submit">Send</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy')
  })
})
