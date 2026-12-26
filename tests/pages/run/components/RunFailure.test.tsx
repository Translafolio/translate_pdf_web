import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RunFailure from '@/pages/run/components/RunFailure'
import { RUN_COPY, STEP_NAMES, TIMELINE_COPY } from '@/pages/run/constants/runCopy'
import type { Run } from '@/shared/models/api'
import { makeFile, makeRun, step, translatedRun } from '@support/factories'
import { renderPage } from '@support/renderPage'

const seen = vi.hoisted(() => ({ buttons: [] as Array<Record<string, unknown>> }))
vi.mock('@/shared/components/documents/RetryRunButton', () => ({
  default: (props: Record<string, unknown>) => {
    seen.buttons.push(props)
    return <button type="button">{`retry ${props.variant}${props.withSavedModels ? ' with saved models' : ''}`}</button>
  },
}))

const file = makeFile({ id: 'file-1' })
const failed = (changes: Partial<Run> = {}) =>
  translatedRun({
    status: 'failed',
    error: 'translation_failed',
    steps: [step({ name: 'ocr', status: 'completed' }), step({ name: 'translation', status: 'failed' }), step({ name: 'rendering', status: 'stopped' })],
    ...changes,
  })
const show = (run: Run, withFile = true) => {
  seen.buttons = []
  return renderPage(<RunFailure run={run} file={withFile ? file : null} />, { path: '/documents/$fileId/runs/$runId', url: '/documents/file-1/runs/run-1' })
}

describe('RunFailure', () => {
  it.each(['queued', 'running', 'completed'] as const)('says nothing about a %s run', async (status) => {
    const { container } = await show(makeRun({ status }))
    expect(container).toBeEmptyDOMElement()
  })

  it('says why the run failed and at which step, offering to fix the models and to retry', async () => {
    await show(failed())
    expect(await screen.findByText(RUN_COPY.failedAt(STEP_NAMES.translation))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: RUN_COPY.openModels })).toHaveAttribute('href', '/models')
    expect(screen.getByRole('button', { name: 'retry secondary with saved models' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'retry primary' })).toBeInTheDocument()
  })

  it.each(['llm_ocr', 'rapidocr'] as const)('offers current models only for model-based OCR failures (%s)', async (engine) => {
    const run = failed({ error: 'ocr_failed', error_cause: null, steps: [step({ name: 'ocr', status: 'failed' })] })
    await show({ ...run, options: { ...run.options, ocr_engine: engine } })
    await screen.findByRole('button', { name: 'retry primary' })
    const current = screen.queryByRole('button', { name: 'retry secondary with saved models' })
    expect(Boolean(current)).toBe(engine === 'llm_ocr')
    expect(Boolean(screen.queryByRole('link', { name: RUN_COPY.openModels }))).toBe(engine === 'llm_ocr')
  })

  it('offers only a retry when the settings are not the cause', async () => {
    await show(failed({ error: 'timed_out' }))
    await screen.findByText(RUN_COPY.failedAt(STEP_NAMES.translation))
    expect(screen.queryByRole('link', { name: RUN_COPY.openModels })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('offers no retry when the document is unknown', async () => {
    await show(failed(), false)
    await screen.findByRole('link', { name: RUN_COPY.openModels })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('names no step when none failed or stopped', async () => {
    await show(failed({ steps: [step({ name: 'ocr', status: 'completed' })] }))
    expect(await screen.findByRole('link', { name: RUN_COPY.openModels })).toBeInTheDocument()
    expect(screen.queryByText(/Stopped at/)).not.toBeInTheDocument()
  })

  it('says a canceled run was canceled, with a retry', async () => {
    await show(failed({ status: 'canceled', error: null, steps: [step({ name: 'ocr', status: 'completed' })] }))
    expect(await screen.findByText(TIMELINE_COPY.canceled)).toBeInTheDocument()
    expect(screen.queryByText(/Stopped at/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'retry primary' })).toBeInTheDocument()
  })

  it('opens the new run once a retry started it', async () => {
    const { router } = await show(failed({ error: 'timed_out' }))
    await screen.findByRole('button', { name: 'retry primary' })
    const onStarted = seen.buttons[0].onStarted as (run: Run) => void
    onStarted(makeRun({ id: 'run-2', file_id: 'file-1' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/documents/file-1/runs/run-2'))
  })
})
