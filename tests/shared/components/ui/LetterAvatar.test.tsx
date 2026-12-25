import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LetterAvatar from '@/shared/components/ui/LetterAvatar'

describe('LetterAvatar', () => {
  it('shows the first letter of a name, and a badge for unseen activity', () => {
    const { container, rerender } = render(<LetterAvatar name="  Ñandú" badge tint="mint" size="lg" className="x" />)
    expect(container).toHaveTextContent('Ñ')
    expect(container.querySelector('span span')).toBeInTheDocument()
    rerender(<LetterAvatar name="   " />)
    expect(container).toHaveTextContent('?')
    expect(container.querySelector('span span')).not.toBeInTheDocument()
  })
})
