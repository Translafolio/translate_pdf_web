import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RunBodyProps } from '@/pages/run/components/RunBody'
import type { RunHeaderProps } from '@/pages/run/components/RunHeader'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import RunPage from '@/pages/run/RunPage'
import { useJobs } from '@/shared/stores/useJobs'
import * as downloads from '@/shared/utils/api/downloadPdf'
import { makeFile, runningRun, translatedRun } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { apiFailed, apiOk, spyApi, type ApiInit } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'

const seen = vi.hoisted(() => ({ header: undefined as unknown, body: undefined as unknown }))
vi.mock('@/pages/run/components/RunHeader', () => ({
  default: (props: RunHeaderProps) => {
    seen.header = props
    return (
      <header>
        <h1>{props.title}</h1>
        <button type="button" onClick={() => props.file && props.run && props.onDownload(props.file, props.run)}>
          download
        </button>
        <button type="button" onClick={() => props.run && props.onCancel(props.run)}>
          cancel
        </button>
      </header>
    )
  },
}))
vi.mock('@/pages/run/components/RunBody', () => ({
  default: (props: RunBodyProps) => {
    seen.body = props
    return <p>run body</p>
  },
}))

const header = () => seen.header as RunHeaderProps
const body = () => seen.body as RunBodyProps
const open = (routes: Parameters<typeof mockGet>[0] = {}) => {
  const get = mockGet({
    '/runs/{run_id}': translatedRun(),
    '/files/{file_id}': makeFile({ id: 'file-1', name: 'book.pdf' }),
    '/languages': [
      { code: 'ja-JP', name: 'Japanese' },
      { code: 'en', name: 'English' },
    ],
    ...routes,
  })
  return renderPage(<RunPage />, { path: '/documents/$fileId/runs/$runId', url: '/documents/file-1/runs/run-1' }).then((result) => ({ ...result, get }))
}

beforeEach(() => {
  seen.header = undefined
  seen.body = undefined
  useJobs.getState().reset()
})

describe('RunPage', () => {
  it('titles the run by its languages, and hands the run and its document on', async () => {
    await open()
    expect(await screen.findByRole('heading', { level: 1, name: 'Japanese to English' })).toBeInTheDocument()
    expect(header()).toMatchObject({ fileId: 'file-1', run: expect.objectContaining({ id: 'run-1' }), file: expect.objectContaining({ id: 'file-1' }) })
    expect(body()).toMatchObject({ pending: false, error: null, file: expect.objectContaining({ id: 'file-1' }) })
    expect(body().run?.id).toBe('run-1')
  })

  it('falls back to the language codes while the languages are not known', async () => {
    await open({ '/languages': new Failure(500) })
    expect(await screen.findByRole('heading', { level: 1, name: 'ja-JP to en' })).toBeInTheDocument()
  })

  it('has a generic title and no run while it loads', async () => {
    await open({ '/runs/{run_id}': () => new Promise(() => undefined) })
    expect(screen.getByRole('heading', { level: 1, name: RUN_COPY.fallbackTitle })).toBeInTheDocument()
    expect(body()).toMatchObject({ run: null, pending: true })
  })

  it('knows no document when it could not be loaded', async () => {
    await open({ '/files/{file_id}': new Failure(404, 'not_found') })
    await screen.findByRole('heading', { level: 1, name: 'Japanese to English' })
    expect(header().file).toBeNull()
    expect(body().file).toBeNull()
  })

  it('treats a run of another document as not found', async () => {
    await open({ '/runs/{run_id}': translatedRun({ file_id: 'other' }) })
    await waitFor(() => expect(body().pending).toBe(false))
    expect(body().run).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: RUN_COPY.fallbackTitle })).toBeInTheDocument()
  })

  it('hands the error on, and loads the run again on retry', async () => {
    const { get } = await open({ '/runs/{run_id}': new Failure(500) })
    await waitFor(() => expect(body().error).not.toBeNull())
    const calls = () => get.mock.calls.filter(([path]) => path === '/runs/{run_id}').length
    const before = calls()
    mockGet({ '/runs/{run_id}': translatedRun(), '/files/{file_id}': makeFile({ id: 'file-1' }) })
    body().onRetry()
    await waitFor(() => expect(body().run?.id).toBe('run-1'))
    expect(calls()).toBeGreaterThanOrEqual(before)
  })

  it('shows this tab’s live copy of the run', async () => {
    await open({ '/runs/{run_id}': runningRun({ id: 'run-1', file_id: 'file-1' }) })
    await waitFor(() => expect(body().run?.status).toBe('running'))
  })

  it('downloads the result, and says when that failed', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    await open()
    await userEvent.click(await screen.findByRole('button', { name: 'download' }))
    await waitFor(() => expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'book (EN).pdf'))
    expect(screen.queryByText(RUN_COPY.downloadFailed)).not.toBeInTheDocument()
    download.mockRejectedValue(new Error('offline'))
    await userEvent.click(screen.getByRole('button', { name: 'download' }))
    expect(await screen.findByText(RUN_COPY.downloadFailed)).toBeInTheDocument()
  })

  it('cancels the run and reloads it', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({}))
    const { get } = await open({ '/runs/{run_id}': (init: ApiInit) => runningRun({ id: init.params.path.run_id, file_id: 'file-1' }) })
    const calls = () => get.mock.calls.filter(([path]) => path === '/runs/{run_id}').length
    await waitFor(() => expect(body().run).not.toBeNull())
    const before = calls()
    await userEvent.click(screen.getByRole('button', { name: 'cancel' }))
    expect(post).toHaveBeenCalledWith('/runs/{run_id}/cancel', { params: { path: { run_id: 'run-1' } } })
    await waitFor(() => expect(calls()).toBeGreaterThan(before))
  })

  it('says when canceling failed', async () => {
    spyApi('POST').mockReturnValue(apiFailed(500))
    await open({ '/runs/{run_id}': runningRun({ id: 'run-1', file_id: 'file-1' }) })
    await waitFor(() => expect(body().run).not.toBeNull())
    await userEvent.click(screen.getByRole('button', { name: 'cancel' }))
    expect(await screen.findByText(/Couldn't cancel/)).toBeInTheDocument()
  })
})
