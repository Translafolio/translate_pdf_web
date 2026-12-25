import type { UseQueryResult } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RunHistory from '@/pages/run/components/RunHistory'
import { RUN_COPY, STEP_NAMES, TIMELINE_COPY } from '@/pages/run/constants/runCopy'
import type { RunEvent } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeEvent } from '@support/factories'

const at = (time: string) => `2026-06-10T${time}Z`
const events = [
  makeEvent({ type: 'run_queued', sequence: 1, step: null, created_at: at('10:00:00') }),
  makeEvent({ type: 'step_started', sequence: 2, step: 'ocr', created_at: at('10:01:00') }),
  makeEvent({ type: 'page_completed', sequence: 3, step: 'ocr', page: 1, created_at: at('10:02:00') }),
  makeEvent({ type: 'step_completed', sequence: 4, step: 'ocr', completed_pages: 10, cached_pages: 2, created_at: at('10:03:00') }),
] as RunEvent[]

const refetch = vi.fn()
const show = (query: Partial<UseQueryResult<RunEvent[]>>) =>
  render(<RunHistory events={{ isPending: false, isError: false, data: undefined, refetch, ...query } as UseQueryResult<RunEvent[]>} />)

describe('RunHistory', () => {
  it('tells what happened, leaving the pages out until asked', async () => {
    show({ data: events })
    expect(screen.getByText(TIMELINE_COPY.queued)).toBeInTheDocument()
    expect(screen.getByText(TIMELINE_COPY.stepStarted(STEP_NAMES.ocr))).toBeInTheDocument()
    expect(screen.queryByText(TIMELINE_COPY.page(STEP_NAMES.ocr, 1))).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: RUN_COPY.showPages }))
    expect(screen.getByText(TIMELINE_COPY.page(STEP_NAMES.ocr, 1))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: RUN_COPY.showPages }))
    expect(screen.queryByText(TIMELINE_COPY.page(STEP_NAMES.ocr, 1))).not.toBeInTheDocument()
  })

  it('shows the detail and the time of each event', () => {
    show({ data: events })
    expect(screen.getByText('10 pages · 2 from your cache · 2 min')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getAllByText(/\d:\d\d:\d\d/)[0].closest('time')).toHaveAttribute('datetime', at('10:00:00'))
  })

  it('says when nothing happened yet', () => {
    show({ data: [] })
    expect(screen.getByText(RUN_COPY.historyEmpty)).toBeInTheDocument()
  })

  it('says when only pages happened, and they are hidden', () => {
    show({ data: [events[2]] })
    expect(screen.getByText(RUN_COPY.historyEmpty)).toBeInTheDocument()
  })

  it('shows a placeholder while loading', () => {
    const { container } = show({ isPending: true })
    expect(container.querySelector('[aria-hidden="true"], [aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByText(RUN_COPY.historyEmpty)).not.toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    show({ isError: true, error: new ApiError(500, null, null) })
    expect(screen.getByText(RUN_COPY.historyFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: RUN_COPY.retry }))
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('keeps the events it has when a refresh failed', () => {
    show({ isError: true, error: new ApiError(500, null, null), data: events })
    expect(screen.queryByText(RUN_COPY.historyFailed)).not.toBeInTheDocument()
    expect(screen.getByText(TIMELINE_COPY.queued)).toBeInTheDocument()
  })
})
