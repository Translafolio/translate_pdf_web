import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Kbd from '@/shared/components/ui/Kbd'

describe('Kbd', () => {
  it('shows a key', () => {
    render(<Kbd>⌘K</Kbd>)
    expect(screen.getByText('⌘K').tagName).toBe('KBD')
  })
})
