import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTranslatedPdf } from '@/pages/workspace/hooks/useTranslatedPdf'
import { completedRun, makeRun } from '@support/factories'

const { opened, result } = vi.hoisted(() => ({
  opened: [] as Array<[string | null, string | undefined]>,
  result: { document: null, error: null, isLoading: false, download: null },
}))
vi.mock('@/shared/hooks/usePdfDocument', () => ({
  usePdfDocument: (path: string | null, version?: string) => {
    opened.push([path, version])
    return result
  },
}))

const last = () => opened.at(-1)
beforeEach(() => {
  opened.length = 0
})

describe('useTranslatedPdf', () => {
  it('gives what the PDF document gives', () => {
    const { result: hook } = renderHook(() => useTranslatedPdf(completedRun(), true, 0))
    expect(hook.current).toBe(result)
  })

  it('opens the translated PDF of the run', () => {
    renderHook(() => useTranslatedPdf(completedRun({ id: 'run/1' }), true, 0))
    expect(last()?.[0]).toBe('/runs/run%2F1/result')
  })

  it('opens nothing without a run', () => {
    renderHook(() => useTranslatedPdf(null, true, 0))
    expect(last()?.[0]).toBeNull()
  })

  it('opens nothing while it is not wanted', () => {
    renderHook(() => useTranslatedPdf(completedRun(), false, 0))
    expect(last()?.[0]).toBeNull()
  })

  it('opens it again for each attempt, and each time the run finishes', () => {
    const run = completedRun({ finished_at: '2026-06-09T09:05:00Z' })
    const { rerender } = renderHook(({ attempt }) => useTranslatedPdf(run, true, attempt), {
      initialProps: { attempt: 0 },
    })
    expect(last()?.[1]).toBe('2026-06-09T09:05:00Z:0')
    rerender({ attempt: 1 })
    expect(last()?.[1]).toBe('2026-06-09T09:05:00Z:1')
  })

  it('opens it again when the run finishes again', () => {
    const { rerender } = renderHook(({ run }) => useTranslatedPdf(run, true, 0), {
      initialProps: { run: completedRun({ finished_at: '2026-06-09T09:05:00Z' }) },
    })
    rerender({ run: completedRun({ finished_at: '2026-06-10T09:05:00Z' }) })
    expect(last()?.[1]).toBe('2026-06-10T09:05:00Z:0')
  })

  it('keeps the last version while a run is rendering again, and has none before it finished', () => {
    const { rerender } = renderHook(({ run }) => useTranslatedPdf(run, true, 0), {
      initialProps: { run: makeRun({ id: 'rerendered', rendering: true, finished_at: null }) },
    })
    expect(last()?.[1]).toBe(':0')
    rerender({ run: completedRun({ id: 'rerendered', finished_at: '2026-06-09T09:05:00Z' }) })
    rerender({ run: makeRun({ id: 'rerendered', rendering: true, finished_at: null }) })
    expect(last()?.[1]).toBe('2026-06-09T09:05:00Z:0')
  })

  it('has no version without a run', () => {
    renderHook(() => useTranslatedPdf(null, true, 2))
    expect(last()?.[1]).toBe(':2')
  })
})

it('does not use a previous run version for a different run still rendering', () => {
  const { rerender } = renderHook(({ run }) => useTranslatedPdf(run, true, 0), {
    initialProps: { run: completedRun({ id: 'previous' }) },
  })
  rerender({ run: makeRun({ id: 'other', rendering: true, finished_at: null }) })
  expect(last()).toEqual(['/runs/other/result', ':0'])
})
