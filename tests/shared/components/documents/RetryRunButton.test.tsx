import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { RUN_LABELS } from '@/shared/constants/runLabels'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import RetryRunButton from '@/shared/components/documents/RetryRunButton'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

const completed = makeRun({ status: 'completed' })

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('RetryRunButton', () => {
  const file = { id: 'file-1', name: 'book.pdf' }

  it('shows nothing for a run that is not over badly', async () => {
    const { container } = await renderWithRouter(<RetryRunButton file={file} run={completed} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('starts the run again, and says which run it started', async () => {
    const started = makeRun({ id: 'run-2', status: 'running' })
    spyApi('POST').mockReturnValue(apiOk(started))
    const onStarted = vi.fn()
    await renderWithRouter(<RetryRunButton file={file} run={makeRun({ status: 'failed' })} onStarted={onStarted} />)
    await userEvent.click(screen.getByRole('button', { name: RUN_LABELS.retry }))
    await waitFor(() => expect(onStarted).toHaveBeenCalledWith(started))
  })

  it('offers the saved models for a canceled run, and works without a listener', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(makeRun({ status: 'running' })))
    await renderWithRouter(<RetryRunButton file={file} run={makeRun({ status: 'canceled' })} withSavedModels variant="primary" />)
    await userEvent.click(screen.getByRole('button', { name: RUN_LABELS.retryWithSavedModels }))
    await waitFor(() => expect(post).toHaveBeenCalled())
    expect(post.mock.calls[0][1].body).toMatchObject({ llm: null })
  })

  it('does not report a run that could not start', async () => {
    spyApi('POST').mockReturnValue(Promise.resolve({ error: { code: 'internal_error', status: 500, title: 'x' }, response: new Response(null, { status: 500 }) }))
    const onStarted = vi.fn()
    await renderWithRouter(<RetryRunButton file={file} run={makeRun({ status: 'failed' })} onStarted={onStarted} />)
    await userEvent.click(screen.getByRole('button', { name: RUN_LABELS.retry }))
    await waitFor(() => expect(screen.getByRole('button', { name: RUN_LABELS.retry })).not.toBeDisabled())
    expect(onStarted).not.toHaveBeenCalled()
  })
})
