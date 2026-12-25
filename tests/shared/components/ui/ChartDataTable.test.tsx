import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ChartDataTable from '@/shared/components/ui/ChartDataTable'

afterEach(() => vi.restoreAllMocks())

describe('ChartDataTable', () => {
  it('gives the numbers to screen readers', () => {
    render(<ChartDataTable caption="Pages" labelHeader="Day" valueHeader="Pages" data={[{ id: 'a', label: 'Mon', display: '5' }]} />)
    expect(screen.getByRole('table', { name: 'Pages' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Mon' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '5' })).toBeInTheDocument()
  })
})
