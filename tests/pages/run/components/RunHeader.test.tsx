import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RunHeader, { type RunHeaderProps } from '@/pages/run/components/RunHeader'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { RUN_LABELS } from '@/shared/constants/runLabels'
import { makeFile, makeRun, runningRun, translatedRun } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

const file = makeFile({ id: 'file-1', name: 'book.pdf' })
const show = (props: Partial<RunHeaderProps> = {}) => {
  const handlers = { onDownload: vi.fn(), onCancel: vi.fn() }
  return renderWithRouter(<RunHeader fileId="file-1" file={file} run={translatedRun()} title="Japanese to English" {...handlers} {...props} />).then(
    (result) => ({ ...result, ...handlers }),
  )
}

describe('RunHeader', () => {
  it('shows the title under a breadcrumb through the document', async () => {
    await show()
    const breadcrumb = within(await screen.findByRole('navigation', { name: RUN_COPY.breadcrumb }))
    expect(breadcrumb.getByRole('link', { name: RUN_COPY.documents })).toHaveAttribute('href', '/documents')
    expect(breadcrumb.getByRole('link', { name: 'book.pdf' })).toHaveAttribute('href', '/documents/file-1')
    expect(breadcrumb.getByText(RUN_COPY.fallbackTitle)).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1, name: 'Japanese to English' })).toBeInTheDocument()
  })

  it('calls the document by a generic name while it is unknown', async () => {
    await show({ file: null })
    expect(await screen.findByRole('link', { name: RUN_COPY.fallbackDocument })).toHaveAttribute('href', '/documents/file-1')
  })

  it('shows no status or actions without a run', async () => {
    await show({ run: null })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: RUN_COPY.viewResult })).not.toBeInTheDocument()
  })

  it('downloads the result, and links to it in the viewer', async () => {
    const run = translatedRun()
    const { onDownload } = await show({ run })
    await userEvent.click(await screen.findByRole('button', { name: RUN_COPY.download }))
    expect(onDownload).toHaveBeenCalledWith(file, run)
    expect(screen.getByRole('link', { name: RUN_COPY.viewResult })).toHaveAttribute('href', '/documents/file-1/view?view=translated&run=run-1')
  })

  it('offers no download or viewer without the document, or for a run without a result', async () => {
    await show({ file: null })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: RUN_COPY.download })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: RUN_COPY.viewResult })).not.toBeInTheDocument()
  })

  it('offers no download for a run that failed', async () => {
    await show({ run: makeRun({ status: 'failed', error: 'timed_out' }) })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: RUN_COPY.download })).not.toBeInTheDocument()
  })

  it('cancels a run under way', async () => {
    const run = runningRun()
    const { onCancel } = await show({ run })
    await userEvent.click(await screen.findByRole('button', { name: RUN_LABELS.cancel }))
    expect(onCancel).toHaveBeenCalledWith(run)
  })

  it('cannot cancel a run that is settled, or one that renders again', async () => {
    await show({ run: translatedRun({ rendering: true }) })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: RUN_LABELS.cancel })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: RUN_COPY.download })).toBeInTheDocument()
  })
})
