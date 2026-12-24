import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunTimes from '@/pages/run/components/RunTimes'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { translatedRun } from '@support/factories'

const NOW = Date.parse('2026-06-10T12:00:00Z')
const value = (label: string) => screen.getByText(label).nextElementSibling as HTMLElement

describe('RunTimes', () => {
  it('shows when the run was created, started and finished, and how long each part took', () => {
    const run = translatedRun()
    render(<RunTimes run={run} endedAt={run.finished_at} now={NOW} />)
    expect(within(value(RUN_COPY.created)).getByText(/2026/)).toHaveAttribute('datetime', run.created_at)
    expect(within(value(RUN_COPY.started)).getByText(/2026/)).toHaveAttribute('datetime', run.started_at)
    expect(within(value(RUN_COPY.finished)).getByText(/2026/)).toHaveAttribute('datetime', run.finished_at)
    expect(value(RUN_COPY.waited)).toHaveTextContent('1 min')
    expect(value(RUN_COPY.took)).toHaveTextContent('5 min')
  })

  it('counts a run that has not ended up to now', () => {
    render(<RunTimes run={translatedRun({ finished_at: null })} endedAt={null} now={NOW} />)
    expect(value(RUN_COPY.finished)).toHaveTextContent(RUN_COPY.notYet)
    expect(value(RUN_COPY.took)).toHaveTextContent('1 h')
  })

  it('counts the wait up to now for a run that has not started', () => {
    render(<RunTimes run={translatedRun({ started_at: null, finished_at: null })} endedAt={null} now={NOW} />)
    expect(value(RUN_COPY.started)).toHaveTextContent(RUN_COPY.notYet)
    expect(value(RUN_COPY.waited)).toHaveTextContent('2 h')
    expect(value(RUN_COPY.took)).toHaveTextContent(RUN_COPY.none)
  })

  it('measures the time taken to when the translation ended, not when the PDF was last updated', () => {
    render(<RunTimes run={translatedRun({ finished_at: '2026-06-10T11:00:00Z' })} endedAt="2026-06-10T10:03:00Z" now={NOW} />)
    expect(value(RUN_COPY.took)).toHaveTextContent('2 min')
  })
})
