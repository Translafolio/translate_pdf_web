import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AreaChart, { type AreaDatum } from '@/shared/components/ui/AreaChart'

afterEach(() => vi.restoreAllMocks())

const days = (values: number[]): AreaDatum[] =>
  values.map((value, index) => ({ id: `d${index}`, label: `Day ${index}`, value, display: `${value} pages` }))

describe('AreaChart', () => {
  const props = { caption: 'Per day', labelHeader: 'Day', valueHeader: 'Pages' }
  const labels = (container: HTMLElement) => Array.from(container.querySelectorAll('[aria-hidden="true"] > div:last-child > span')).map((el) => el.textContent)

  it('draws the line and the area, and marks the highlighted point', () => {
    const { container } = render(<AreaChart {...props} data={days([0, 10, 10, 0])} highlightId="d1" ticks={4} height={100} />)
    const [area, line] = Array.from(container.querySelectorAll('svg path'))
    expect(line.getAttribute('d')).toMatch(/^M 0 100 C/)
    expect(area.getAttribute('d')).toMatch(/Z$/)
    expect(container.querySelector('svg linearGradient, svg lineargradient')).toBeInTheDocument()
    expect(screen.getAllByText('10 pages')).toHaveLength(3)
    expect(screen.getByRole('table', { name: 'Per day' })).toBeInTheDocument()
  })

  it('shows no marker without a highlight', () => {
    render(<AreaChart {...props} data={days([1, 2])} highlightId="missing" />)
    expect(screen.queryByText('1 pages')).toBeInTheDocument() // only in the hidden table
    expect(screen.getAllByText('2 pages')).toHaveLength(1)
  })

  it('draws a single point in the middle, and a nothing for no data', () => {
    const { container, rerender } = render(<AreaChart {...props} data={days([3])} />)
    expect(container.querySelectorAll('svg path')[1].getAttribute('d')).toBe('M 50 0')
    rerender(<AreaChart {...props} data={[]} />)
    expect(container.querySelectorAll('svg path')[1].getAttribute('d')).toBe('')
    expect(container.querySelectorAll('svg path')[0].getAttribute('d')).toBe('')
  })

  it('has whole-number ticks even for a low maximum', () => {
    const { container } = render(<AreaChart {...props} data={days([0, 0])} />)
    const ticks = Array.from(container.querySelectorAll('[aria-hidden="true"] > div:first-child > span')).map((el) => el.textContent)
    expect(ticks).toEqual(['1', '0'])
  })

  it('labels about seven days on the axis when there are many', () => {
    const { container } = render(<AreaChart {...props} data={days(Array.from({ length: 30 }, (_, i) => i))} />)
    const shown = labels(container).filter(Boolean)
    expect(shown.length).toBeGreaterThan(0)
    expect(shown.length).toBeLessThan(30)
    expect(shown.at(-1)).toBe('Day 29')
  })

  it('follows the pointer, and goes back to the highlight when it leaves', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 100 } as DOMRect)
    const { container } = render(<AreaChart {...props} data={days([1, 2, 3, 4, 5])} highlightId="d4" />)
    const plot = container.querySelector('svg')!.parentElement!
    const move = (clientX: number) => {
      const event = createEvent.pointerMove(plot)
      Object.defineProperty(event, 'clientX', { value: clientX })
      fireEvent(plot, event)
    }
    expect(screen.getAllByText('5 pages')).toHaveLength(2)
    move(0)
    expect(screen.getAllByText('1 pages')).toHaveLength(2)
    move(500)
    expect(screen.getAllByText('5 pages')).toHaveLength(2)
    move(-500)
    expect(screen.getAllByText('1 pages')).toHaveLength(2)
    fireEvent.pointerLeave(plot)
    expect(screen.getAllByText('5 pages')).toHaveLength(2)
  })

  it('ignores the pointer when there is no data', () => {
    const { container } = render(<AreaChart {...props} data={[]} />)
    fireEvent.pointerMove(container.querySelector('svg')!.parentElement!)
    expect(container.querySelectorAll('svg path')[1].getAttribute('d')).toBe('')
  })
})
