import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TextField from '@/shared/components/ui/TextField'

describe('TextField', () => {
  it('labels a text field and links its hint and error', () => {
    render(<TextField label="Email" hint="We keep it private" error="Invalid" leadingIcon={<i data-testid="lead" />} trailing={<i data-testid="trail" />} />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('We keep it private Invalid')
    expect(screen.getByTestId('lead')).toBeInTheDocument()
    expect(screen.getByTestId('trail')).toBeInTheDocument()
  })

  it('keeps a plain text field simple, and lets the label be hidden', () => {
    render(<TextField label="Name" hideLabel id="n" disabled className="x" />)
    const input = screen.getByLabelText('Name')
    expect(input).toHaveAttribute('id', 'n')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(input).toBeDisabled()
  })
})
