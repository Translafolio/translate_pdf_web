import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun, step } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { JOB_LABELS } from '@/shared/constants/jobLabels'
import type { Job } from '@/shared/models/jobs'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import * as downloads from '@/shared/utils/api/downloadPdf'
import JobToast from '@/shared/components/jobs/JobToast'

// Added to the store, then read back, so the toasts act on real jobs.
const addJob = (changes: Partial<Job> & { run?: Run | null } = {}) => {
  const { run, fileName, fileId, options, source } = { run: null, fileName: 'book.pdf', fileId: 'file-1', options: null, source: null, ...changes }
  const id = useJobs.getState().add({ fileName, fileId, source, options, run })
  useJobs.setState((state) => ({
    jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...changes, id, run } : job)),
  }))
  return useJobs.getState().jobs.find((job) => job.id === id) as Job
}

beforeEach(() => useJobs.getState().reset())

afterEach(() => vi.useRealTimers())

describe('JobToast', () => {
  const toast = async (job: Job) => renderWithRouter(<JobToast job={job} />)

  it('opens and downloads a finished translation', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    await toast(addJob({ run: makeRun({ status: 'completed' }) }))
    expect(screen.getByRole('link', { name: JOB_LABELS.open })).toHaveAttribute('href', '/documents/file-1')
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.download }))
    expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'book (EN).pdf')
  })

  it('offers nothing for a finished translation of a file that is gone', async () => {
    await toast(addJob({ run: makeRun({ status: 'completed' }), fileId: null }))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: JOB_LABELS.collapse })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: JOB_LABELS.cancel })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: JOB_LABELS.retry })).not.toBeInTheDocument()
  })

  it('cancels a running translation, and shows its steps', async () => {
    const cancel = spyApi('POST').mockReturnValue(apiOk(makeRun({ status: 'canceled' })))
    await toast(addJob({ run: makeRun({ status: 'running', steps: [step({ name: 'ocr', status: 'running', total_pages: 4, completed_pages: 1 })] }) }))
    expect(screen.getAllByRole('progressbar').length).toBeGreaterThan(0)
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.cancel }))
    expect(cancel).toHaveBeenCalledWith('/runs/{run_id}/cancel', expect.anything())
  })

  it('shows a ring while uploading, and can cancel it', async () => {
    await toast(addJob({ fileId: null, upload: { loaded: 5, total: 10 } }))
    expect(screen.getByRole('progressbar', { name: /Uploading · 50%/, hidden: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: JOB_LABELS.cancel })).toBeInTheDocument()
  })

  it('links a failed run to its details, and tries again', async () => {
    const create = spyApi('POST').mockReturnValue(apiOk(makeRun({ status: 'running' })))
    const run = makeRun({ status: 'failed', error: 'ocr_failed' })
    await toast(addJob({ run, options: run.options }))
    expect(screen.getByRole('link', { name: /Details/ })).toHaveAttribute('href', '/documents/file-1/runs/run-1')
    expect(screen.queryByRole('link', { name: JOB_LABELS.settings })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.retry }))
    expect(create).toHaveBeenCalledWith('/files/{file_id}/runs', expect.anything())
  })

  it('points a run that failed on settings to the settings', async () => {
    const run = makeRun({ status: 'failed', error: 'translation_failed' })
    await toast(addJob({ run, options: run.options }))
    expect(screen.getByRole('link', { name: JOB_LABELS.settings })).toHaveAttribute('href', '/models')
    expect(screen.getByRole('button', { name: JOB_LABELS.retry })).toBeInTheDocument()
  })

  it('points a failure that cannot be retried to the settings only', async () => {
    await toast(addJob({ failure: { message: 'No model', needsSettings: true }, fileId: null }))
    expect(screen.getByRole('link', { name: JOB_LABELS.settings })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: JOB_LABELS.retry })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Details/ })).not.toBeInTheDocument()
  })

  it('retries a failure that has nothing to do with settings, without a details link', async () => {
    await toast(addJob({ failure: { message: 'Offline', needsSettings: false }, options: makeRun().options }))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: JOB_LABELS.retry })).toBeInTheDocument()
  })

  it('has no actions for a failure that can neither be retried nor fixed', async () => {
    await toast(addJob({ failure: { message: 'Offline', needsSettings: false }, fileId: null }))
    expect(screen.queryByRole('button', { name: JOB_LABELS.retry })).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('copies the upload action and message without the document name', async () => {
    const user = userEvent.setup()
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    await toast(addJob({
      fileId: null,
      failure: { message: 'File too large.', needsSettings: false, details: { 'HTTP status': '413' } },
    }))
    await user.click(screen.getByText('Advanced details'))
    await user.click(await screen.findByRole('button', { name: 'Copy details' }))
    expect(write).toHaveBeenCalledWith('Action: Upload PDF for translation\nMessage: File too large.\nHTTP status: 413')
  })

  it('shows a notice under the text', async () => {
    await toast(addJob({
      notice: 'Could not cancel',
      noticeDetails: { failedAction: 'Cancel translation', details: { 'HTTP status': '409' } },
    }))
    expect(screen.getByText('Could not cancel')).toBeInTheDocument()
  })

  it('collapses and dismisses', async () => {
    const job = addJob({})
    await toast(job)
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.collapse }))
    expect(useJobs.getState().jobs[0].collapsed).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(useJobs.getState().jobs).toHaveLength(0)
  })

  describe('closing by itself', () => {
    const finished = () => addJob({ run: makeRun({ status: 'completed' }) })

    it('closes a finished toast after a while', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      await toast(finished())
      expect(useJobs.getState().jobs).toHaveLength(1)
      act(() => vi.advanceTimersByTime(8_000))
      expect(useJobs.getState().jobs).toHaveLength(0)
    })

    it('never closes one that is still working', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      await toast(addJob({ run: makeRun({ status: 'running' }) }))
      act(() => vi.advanceTimersByTime(60_000))
      expect(useJobs.getState().jobs).toHaveLength(1)
    })

    it('waits while the pointer is over it, and starts over after', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const { container } = await toast(finished())
      const wrapper = container.firstElementChild as HTMLElement
      fireEvent.mouseEnter(wrapper)
      act(() => vi.advanceTimersByTime(20_000))
      expect(useJobs.getState().jobs).toHaveLength(1)
      fireEvent.mouseLeave(wrapper)
      act(() => vi.advanceTimersByTime(8_000))
      expect(useJobs.getState().jobs).toHaveLength(0)
    })

    it('waits while focus is inside it, even when it moves between its buttons', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      await toast(finished())
      const open = screen.getByRole('link', { name: JOB_LABELS.open })
      const download = screen.getByRole('button', { name: JOB_LABELS.download })
      fireEvent.focus(open)
      fireEvent.blur(open, { relatedTarget: download })
      act(() => vi.advanceTimersByTime(20_000))
      expect(useJobs.getState().jobs).toHaveLength(1)
      fireEvent.blur(download, { relatedTarget: document.body })
      act(() => vi.advanceTimersByTime(8_000))
      expect(useJobs.getState().jobs).toHaveLength(0)
    })

    it('treats focus leaving the window as leaving the toast', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      await toast(finished())
      const download = screen.getByRole('button', { name: JOB_LABELS.download })
      fireEvent.focus(download)
      fireEvent.blur(download, { relatedTarget: null })
      act(() => vi.advanceTimersByTime(8_000))
      expect(useJobs.getState().jobs).toHaveLength(0)
    })
  })
})
