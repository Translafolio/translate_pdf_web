import type { UseQueryResult } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RunContent from '@/pages/run/components/RunContent'
import { useRunEvents } from '@/pages/run/hooks/useRunEvents'
import type { RunEvent } from '@/shared/models/api'
import { makeEvent, makeFile, runningRun, translatedRun } from '@support/factories'

const { seen, stub } = vi.hoisted(() => {
  const seen: Record<string, Record<string, unknown>> = {}
  // A part that shows its name and keeps what it was given.
  const stub = (name: string) => ({
    default: (props: Record<string, unknown>) => {
      seen[name] = props
      return name
    },
  })
  return { seen, stub }
})
vi.mock('@/pages/run/hooks/useRunEvents', () => ({ useRunEvents: vi.fn() }))
vi.mock('@/pages/run/components/RunConfiguration', () => stub('configuration'))
vi.mock('@/pages/run/components/RunFailure', () => stub('failure'))
vi.mock('@/pages/run/components/RunHistory', () => stub('history'))
vi.mock('@/pages/run/components/RunModels', () => stub('models'))
vi.mock('@/pages/run/components/RunSteps', () => stub('steps'))
vi.mock('@/pages/run/components/RunTimes', () => stub('times'))

const at = (time: string) => `2026-06-10T${time}Z`
const events = [
  makeEvent({ type: 'step_started', sequence: 1, step: 'ocr', created_at: at('10:01:00') }),
  makeEvent({ type: 'step_completed', sequence: 2, step: 'ocr', created_at: at('10:03:00') }),
  makeEvent({ type: 'run_completed', sequence: 3, step: null, created_at: at('10:05:00') }),
] as RunEvent[]
const answer = (data: RunEvent[] | undefined) => vi.mocked(useRunEvents).mockReturnValue({ data } as UseQueryResult<RunEvent[]>)

beforeEach(() => {
  vi.clearAllMocks()
  for (const key of Object.keys(seen)) delete seen[key]
})

describe('RunContent', () => {
  it('shows every part of the run', () => {
    answer(events)
    const run = translatedRun()
    const file = makeFile({ page_count: 10 })
    render(<RunContent run={run} file={file} />)
    expect(Object.keys(seen).sort()).toEqual(['configuration', 'failure', 'history', 'models', 'steps', 'times'])
    expect(seen.failure).toEqual({ run, file })
    expect(seen.configuration).toEqual({ run, pageCount: 10 })
    expect(seen.models).toEqual({ run })
    expect(seen.history.events).toEqual({ data: events })
  })

  it('gives the steps how long each took, and the times when the translation ended', () => {
    answer(events)
    render(<RunContent run={translatedRun()} file={null} />)
    expect([...(seen.steps.durations as Map<string, number>)]).toEqual([['ocr', 120_000]])
    expect(seen.times).toMatchObject({ endedAt: at('10:05:00') })
  })

  it('does not know the page count without the document', () => {
    answer(events)
    render(<RunContent run={translatedRun()} file={null} />)
    expect(seen.configuration.pageCount).toBeNull()
  })

  it('works from no events until they load', () => {
    answer(undefined)
    const run = translatedRun()
    render(<RunContent run={run} file={null} />)
    expect((seen.steps.durations as Map<string, number>).size).toBe(0)
    expect(seen.times.endedAt).toBe(run.finished_at)
  })

  it('keeps reading events while the run is under way, and stops once it is settled', () => {
    answer(events)
    const { rerender } = render(<RunContent run={runningRun()} file={null} />)
    expect(useRunEvents).toHaveBeenLastCalledWith('run-live', true)
    rerender(<RunContent run={translatedRun()} file={null} />)
    expect(useRunEvents).toHaveBeenLastCalledWith('run-1', false)
  })
})
