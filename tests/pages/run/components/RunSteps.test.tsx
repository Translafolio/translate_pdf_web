import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunSteps from '@/pages/run/components/RunSteps'
import { RUN_COPY, STEP_NAMES, STEP_STATUS_LABELS } from '@/pages/run/constants/runCopy'
import type { RunStepName } from '@/shared/models/api'
import { runningRun, step, translatedRun } from '@support/factories'

const durations = new Map<RunStepName, number>([['ocr', 120_000]])
const table = () => within(screen.getByRole('table', { name: RUN_COPY.stepsCaption }))

describe('RunSteps', () => {
  it('shows what each step did: its status, pages, pages from cache and time', () => {
    render(<RunSteps run={translatedRun()} durations={durations} />)
    const ocr = table().getByRole('row', { name: new RegExp(STEP_NAMES.ocr) })
    expect(within(ocr).getByText(STEP_STATUS_LABELS.completed)).toBeInTheDocument()
    expect(within(ocr).getByText('10 of 10')).toBeInTheDocument()
    expect(within(ocr).getByText('2')).toBeInTheDocument()
    expect(within(ocr).getByText('2 min')).toBeInTheDocument()
  })

  it('shows dashes for a step without a page count or a time', () => {
    render(<RunSteps run={translatedRun()} durations={durations} />)
    const rendering = table().getByRole('row', { name: new RegExp(STEP_NAMES.rendering) })
    expect(within(rendering).getAllByText(RUN_COPY.none)).toHaveLength(2)
  })

  it.each(Object.entries(STEP_STATUS_LABELS))('labels a %s step', (status, label) => {
    render(<RunSteps run={translatedRun({ steps: [step({ name: 'ocr', status: status as keyof typeof STEP_STATUS_LABELS })] })} durations={new Map()} />)
    expect(table().getByText(label)).toBeInTheDocument()
  })

  it('shows live progress while the run is under way, and none once it is settled', () => {
    const { rerender } = render(<RunSteps run={runningRun()} durations={new Map()} />)
    expect(screen.getAllByRole('progressbar').length).toBeGreaterThan(0)
    rerender(<RunSteps run={translatedRun()} durations={new Map()} />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
