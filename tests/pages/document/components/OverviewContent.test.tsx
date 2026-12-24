import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OverviewContent, { type OverviewContentProps } from '@/pages/document/components/OverviewContent'
import type { RunsListProps } from '@/pages/document/components/RunsList'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import type { Folder } from '@/shared/models/api'
import { formatRelativeTime } from '@/shared/utils/format'
import { makeFile, makeRun } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

const seen = vi.hoisted(() => ({ runs: undefined as unknown, editor: undefined as unknown }))
vi.mock('@/pages/document/components/PreviewCard', () => ({ default: () => <span>preview card</span> }))
vi.mock('@/pages/document/components/RunsList', () => ({
  default: (props: object) => {
    seen.runs = props
    return <span>runs list</span>
  },
}))
vi.mock('@/pages/document/components/TextEditor', () => ({
  default: (props: object) => {
    seen.editor = props
    return <span>text editor</span>
  },
}))

const NOW = Date.parse('2026-06-10T12:00:00Z')
const file = makeFile({ id: 'file-1', created_at: '2026-06-09T12:00:00Z' })
const done = makeRun({ id: 'run-1', status: 'completed', created_at: '2026-06-10T10:00:00Z', finished_at: '2026-06-10T10:06:00Z' })
const running = makeRun({ id: 'run-2', status: 'running', created_at: '2026-06-10T11:00:00Z', finished_at: null })

const show = (props: Partial<OverviewContentProps> = {}) => {
  const onReloadRuns = vi.fn()
  return renderWithRouter(
    <OverviewContent
      file={file}
      folder={null}
      runs={[done]}
      latest={done}
      runsPending={false}
      runsError={null}
      onReloadRuns={onReloadRuns}
      now={NOW}
      {...props}
    />,
  ).then((result) => ({ ...result, onReloadRuns }))
}

beforeEach(() => {
  seen.runs = undefined
  seen.editor = undefined
})

describe('OverviewContent', () => {
  it('shows the properties and the preview, the runs and the text editor', async () => {
    await show()
    expect(await screen.findByLabelText(OVERVIEW_COPY.properties)).toBeInTheDocument()
    expect(screen.getByText('preview card')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: OVERVIEW_COPY.runs })).toBeInTheDocument()
    expect(screen.getByText('runs list')).toBeInTheDocument()
    expect(screen.getByText('text editor')).toBeInTheDocument()
  })

  it('puts the folder in the properties', async () => {
    await show({ folder: { id: 'f1', name: 'Alpha', file_count: 1 } as Folder })
    expect(await screen.findByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '/documents?folder=f1')
  })

  it('reloads the runs when the list asks to, after a retry or a cancel', async () => {
    const { onReloadRuns } = await show()
    const props = seen.runs as RunsListProps
    props.onRetry()
    props.onCanceled()
    expect(onReloadRuns).toHaveBeenCalledTimes(2)
  })

  it('hands the editor the newest translated run, and says whether it should wait', async () => {
    await show({ runs: [running, done], latest: running })
    expect(seen.editor).toEqual({ file, run: done, waiting: true })
  })

  it('does not ask the editor to wait once the latest run ended, or when there is none', async () => {
    await show()
    expect(seen.editor).toMatchObject({ run: done, waiting: false })
    await show({ runs: [], latest: null })
    expect(seen.editor).toMatchObject({ run: null, waiting: false })
  })

  it('says when it was last updated: when the latest run finished', async () => {
    await show()
    expect(await screen.findByText(OVERVIEW_COPY.lastUpdated(formatRelativeTime(done.finished_at as string, NOW)))).toBeInTheDocument()
  })

  it('says when it was last updated: when the latest run started, if it has not finished', async () => {
    await show({ runs: [running], latest: running })
    expect(await screen.findByText(OVERVIEW_COPY.lastUpdated(formatRelativeTime(running.created_at, NOW)))).toBeInTheDocument()
  })

  it('says when it was last updated: when the file was uploaded, if it never ran', async () => {
    await show({ runs: [], latest: null })
    expect(await screen.findByText(OVERVIEW_COPY.lastUpdated(formatRelativeTime(file.created_at, NOW)))).toBeInTheDocument()
  })

  it('passes the runs, their loading and their error on to the list', async () => {
    const error = new Error('x')
    await show({ runs: undefined, runsPending: true, runsError: error })
    expect(seen.runs).toMatchObject({ file, runs: undefined, isPending: true, error })
  })
})
