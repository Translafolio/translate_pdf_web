import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '@/shared/constants/app'
import Logo from '@/shared/components/brand/Logo'

describe('Logo', () => {
  it('names the mark by the product when it stands alone', () => {
    render(<Logo size={40} />)
    expect(screen.getByRole('img', { name: APP_NAME })).toHaveAttribute('width', '40')
  })

  it('writes the name beside the mark, and hides the mark from screen readers', () => {
    const { container } = render(<Logo withName />)
    expect(container).toHaveTextContent(APP_NAME)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
