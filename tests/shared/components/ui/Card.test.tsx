import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Card from '@/shared/components/ui/Card'

describe('Card', () => {
  it('lays out a card', () => {
    render(<Card interactive padded={false} data-testid="card" className="x">hi</Card>)
    expect(screen.getByTestId('card')).toHaveTextContent('hi')
    render(<Card data-testid="plain">plain</Card>)
    expect(screen.getByTestId('plain')).toBeInTheDocument()
  })
})
