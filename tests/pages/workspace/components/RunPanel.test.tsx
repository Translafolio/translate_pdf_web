import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RunPanel, { type RunPanelProps } from '@/pages/workspace/components/RunPanel'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import { RUN_LABELS } from '@/shared/constants/runLabels'
import type { Run } from '@/shared/models/api'
import { completedRun, failedRun, makeFile, makeRun, runningRun } from '@support/factories'
import { renderPage } from '@support/renderPage'

type History = { runs: Run[]; shownRunId: string | null; now: number; onShow: (run: Run) => void }
const { cancel, cancelState, seen } = vi.hoisted(() => ({
  cancel: vi.fn(),
  cancelState: { error: null as string | null },
  seen: { history: null as null | History, options: null as null | Run, onCanceled: null as null | (() => void), retry: null as null | { runId: string; variant?: string } },
}))
vi.mock('@/shared/hooks/useCancelRun', () => ({
  useCancelRun: (onCanceled: () => void) => {
    seen.onCanceled = onCanceled
    return { cancel, error: cancelState.error }
  },
}))
vi.mock('@/pages/workspace/components/RunHistory', () => ({
  default: (props: History) => {
    seen.history = props
    return `history-${props.runs.length}`
  },
}))
vi.mock('@/pages/workspace/components/RunOptions', () => ({
  default: ({ run }: { run: Run }) => {
    seen.options = run
    return `options-${run.id}`
  },
}))
vi.mock('@/shared/components/documents/RetryRunButton', () => ({
  default: ({ run, variant }: { run: Run; variant?: string }) => {
    seen.retry = { runId: run.id, variant }
    return 'retry-button'
  },
}))

const file = makeFile({ id: 'file-1' })
const show = (runs: Run[], changes: Partial<RunPanelProps> = {}) => {
  const onShow = vi.fn()
  const onChanged = vi.fn()
  const view = renderPage(<RunPanel file={file} runs={runs} shownRunId={null} onShow={onShow} onChanged={onChanged} {...changes} />, {
    path: '/documents/$fileId/view',
    url: '/documents/file-1/view',
  })
  return view.then(() => ({ onShow, onChanged }))
}

beforeEach(() => {
  vi.clearAllMocks()
  cancelState.error = null
  seen.history = null
  seen.options = null
  seen.retry = null
})

describe('RunPanel', () => {
  describe('without runs', () => {
    it('says there is nothing yet, and shows no options or history', async () => {
      await show([])
      expect(screen.getByRole('complementary', { name: WORKSPACE_COPY.panel })).toBeInTheDocument()
      expect(screen.getByText(WORKSPACE_COPY.panelNone)).toBeInTheDocument()
      expect(screen.getByText(WORKSPACE_COPY.panelNoneText)).toBeInTheDocument()
      expect(seen.options).toBeNull()
      expect(seen.history).toBeNull()
    })
  })

  describe('with a finished run', () => {
    it("shows the latest run's options and the history, and the shown run", async () => {
      const runs = [completedRun({ id: 'a' }), completedRun({ id: 'b' })]
      const { onShow } = await show(runs, { shownRunId: 'b' })
      expect(screen.getByText('options-a')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: WORKSPACE_COPY.options })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: WORKSPACE_COPY.history })).toBeInTheDocument()
      expect(seen.history?.runs).toEqual(runs)
      expect(seen.history?.shownRunId).toBe('b')
      seen.history?.onShow(runs[1] as Run)
      expect(onShow).toHaveBeenCalledWith(runs[1])
    })

    it('shows at most the ten latest runs in the history', async () => {
      const runs = Array.from({ length: 12 }, (_, index) => completedRun({ id: `run-${index}` }))
      await show(runs)
      expect(seen.history?.runs).toEqual(runs.slice(0, 10))
    })

    it('hands the history the time, to say how long ago each started', async () => {
      await show([completedRun()])
      expect(seen.history?.now).toBeGreaterThan(0)
    })

    it('shows no progress, no cancel and no error', async () => {
      await show([completedRun()])
      expect(screen.queryByRole('region', { name: WORKSPACE_COPY.steps })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: RUN_LABELS.cancel })).not.toBeInTheDocument()
      expect(screen.queryByText('retry-button')).not.toBeInTheDocument()
    })
  })

  describe('with a run in progress', () => {
    it('shows its steps and lets it be canceled', async () => {
      const run = runningRun()
      const { onChanged } = await show([run])
      expect(screen.getByRole('region', { name: WORKSPACE_COPY.steps })).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: RUN_LABELS.cancel }))
      expect(cancel).toHaveBeenCalledWith(run)
      seen.onCanceled?.()
      expect(onChanged).toHaveBeenCalledTimes(1)
    })

    it('says why it could not be canceled', async () => {
      cancelState.error = 'It was too late.'
      await show([runningRun()])
      expect(screen.getByText('It was too late.')).toBeInTheDocument()
    })

    it('has no cancel while the pages render again', async () => {
      await show([completedRun({ rendering: true })])
      expect(screen.getByRole('region', { name: WORKSPACE_COPY.steps })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: RUN_LABELS.cancel })).not.toBeInTheDocument()
    })
  })

  describe('with a failed run', () => {
    it('says why, and offers to try again', async () => {
      await show([failedRun({ error: 'ocr_failed' })])
      expect(screen.getByText(/Reading the pages failed/)).toBeInTheDocument()
      expect(screen.getByText('retry-button')).toBeInTheDocument()
      expect(seen.retry).toEqual({ runId: 'run-bad', variant: 'secondary' })
      expect(screen.queryByRole('link', { name: WORKSPACE_COPY.openSettings })).not.toBeInTheDocument()
    })

    it('links to the settings when the fix is there', async () => {
      await show([failedRun({ error: 'credential_unavailable' })])
      expect(screen.getByRole('link', { name: WORKSPACE_COPY.openSettings })).toHaveAttribute('href', '/models')
    })

    it('says what is unknown when the run gave no reason', async () => {
      await show([makeRun({ status: 'failed', error: null })])
      expect(screen.getByText('retry-button')).toBeInTheDocument()
    })
  })

  it('shows no failure alert for a canceled run', async () => {
    await show([makeRun({ status: 'canceled' })])
    expect(screen.queryByText('retry-button')).not.toBeInTheDocument()
  })
})
