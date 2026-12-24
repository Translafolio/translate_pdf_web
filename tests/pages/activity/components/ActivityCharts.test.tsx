import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { completedRun, failedRun, runningRun } from '@support/factories'
import ActivityCharts from '@/pages/activity/components/ActivityCharts'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

const NOW = Date.parse('2026-06-10T12:00:00Z')

describe('ActivityCharts', () => {
  it('charts the pages and the runs finished each day', () => {
    render(<ActivityCharts runs={[completedRun(), runningRun(), failedRun()]} now={NOW} />)
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.pagesPerDay })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.completedRuns })).toBeInTheDocument()
    const pages = within(screen.getByRole('table', { name: ACTIVITY_COPY.pagesPerDay, hidden: true }))
    expect(pages.getAllByRole('row', { hidden: true })).toHaveLength(15)
    expect(pages.getAllByRole('row', { name: /Tue/, hidden: true }).map((row) => row.textContent)).toContain('Tue8')
    const runs = within(screen.getByRole('table', { name: ACTIVITY_COPY.completedRuns, hidden: true }))
    expect(runs.getAllByRole('row', { hidden: true })).toHaveLength(31)
  })

  it('charts zero for days without runs', () => {
    render(<ActivityCharts runs={[]} now={NOW} />)
    const pages = within(screen.getByRole('table', { name: ACTIVITY_COPY.pagesPerDay, hidden: true }))
    for (const row of pages.getAllByRole('row', { hidden: true }).slice(1)) expect(row).toHaveTextContent('0')
  })
})
