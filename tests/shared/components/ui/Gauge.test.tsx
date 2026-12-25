import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Gauge, { type GaugeSegment } from '@/shared/components/ui/Gauge'

afterEach(() => vi.restoreAllMocks())

describe('Gauge', () => {
  const segments: GaugeSegment[] = [
    { id: 'a', label: 'Documents', value: 20, display: '20 MB', color: 'red' },
    { id: 'b', label: 'Results', value: 30, display: '30 MB', color: 'blue' },
    { id: 'c', label: 'Empty', value: 0, display: '0 MB', color: 'green' },
    { id: 'd', label: 'Over', value: 500, display: '500 MB', color: 'gray' },
  ]

  it('draws an arc per segment that has room, and lists every one', () => {
    const { container } = render(<Gauge segments={segments} max={100} centerValue="50 MB" centerCaption="used" />)
    // The track, then a, b and d; the empty segment has no length.
    expect(container.querySelectorAll('path')).toHaveLength(4)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText('50 MB')).toBeInTheDocument()
    expect(screen.getByText('used')).toBeInTheDocument()
  })

  it('draws only the track when the scale is empty, and needs no caption', () => {
    const { container } = render(<Gauge segments={segments.slice(0, 1)} max={0} centerValue="0" />)
    expect(container.querySelectorAll('path')).toHaveLength(1)
    expect(screen.queryByText('used')).not.toBeInTheDocument()
  })
})
