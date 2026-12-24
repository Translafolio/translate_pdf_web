import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Skeleton from '@/shared/components/ui/Skeleton'

describe('Skeleton', () => {
  it('draws a hidden placeholder of the given size', () => {
    const { container, rerender } = render(<Skeleton />)
    const shape = container.firstElementChild as HTMLElement
    expect(shape).toHaveAttribute('aria-hidden', 'true')
    expect(shape).toHaveStyle({ width: '100%', height: '16px' })
    rerender(<Skeleton width={40} height={8} radius={4} className="x" />)
    expect(container.firstElementChild).toHaveStyle({ width: '40px', height: '8px', borderRadius: '4px' })
  })
})
