import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BarChart, { type BarDatum } from '@/shared/components/ui/BarChart'

afterEach(() => vi.restoreAllMocks())

describe('BarChart', () => {
  const data: BarDatum[] = [
    { id: 'a', label: 'Mon', value: 2, display: '2' },
    { id: 'b', label: 'Tue', value: 4, display: '4' },
  ]

  it('highlights one bar and marks the others with a line', () => {
    const { container } = render(<BarChart caption="Per day" labelHeader="Day" valueHeader="Pages" data={data} highlightId="b" height={120} />)
    expect(container.querySelectorAll('[data-highlighted="true"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-highlighted="false"]')).toHaveLength(1)
    expect(screen.getByRole('table', { name: 'Per day' })).toBeInTheDocument()
  })

  it('draws flat bars when every value is zero, and nothing for no data', () => {
    const { container, rerender } = render(<BarChart caption="Per day" labelHeader="Day" valueHeader="Pages" data={[{ id: 'a', label: 'Mon', value: 0, display: '0' }]} />)
    expect(container.querySelector('[data-highlighted]')).toBeInTheDocument()
    rerender(<BarChart caption="Per day" labelHeader="Day" valueHeader="Pages" data={[]} />)
    expect(container.querySelector('[data-highlighted]')).not.toBeInTheDocument()
  })
})
