import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import OverviewHeader, { type OverviewHeaderProps } from '@/pages/document/components/OverviewHeader'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import type { Folder } from '@/shared/models/api'
import { makeFile, makeRun } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

const file = makeFile({ id: 'file-1', name: 'book.pdf' })
const open = (props: Partial<OverviewHeaderProps> = {}) => {
  const handlers = { onDownloadOriginal: vi.fn(), onDownloadTranslation: vi.fn(), onDelete: vi.fn() }
  return renderWithRouter(<OverviewHeader file={file} title="book.pdf" folder={null} latest={null} {...handlers} {...props} />).then(
    (result) => ({ ...result, ...handlers }),
  )
}

describe('OverviewHeader', () => {
  it('shows the title in a breadcrumb through Documents', async () => {
    await open()
    const breadcrumb = await screen.findByRole('navigation', { name: OVERVIEW_COPY.breadcrumb })
    expect(breadcrumb).toHaveTextContent('book.pdf')
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.home })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.documents })).toHaveAttribute('href', '/documents')
    expect(screen.getByRole('heading', { level: 1, name: 'book.pdf' })).toBeInTheDocument()
  })

  it('goes through the folder when the document is in one', async () => {
    await open({ folder: { id: 'f1', name: 'Alpha', file_count: 1 } as Folder })
    expect(await screen.findByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '/documents?folder=f1')
    expect(screen.queryByRole('link', { name: OVERVIEW_COPY.documents })).not.toBeInTheDocument()
  })

  it('shows only the title while there is no document', async () => {
    await open({ file: null, title: OVERVIEW_COPY.fallbackTitle })
    expect(await screen.findByRole('heading', { level: 1, name: OVERVIEW_COPY.fallbackTitle })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: OVERVIEW_COPY.translate })).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('links to translate and to extract text for the document', async () => {
    await open()
    expect(await screen.findByRole('link', { name: OVERVIEW_COPY.translate })).toHaveAttribute('href', '/translate?file=file-1')
    expect(screen.getByRole('link', { name: OVERVIEW_COPY.extractText })).toHaveAttribute('href', '/tools/ocr?file=file-1')
  })

  it('hands the actions menu its choices', async () => {
    const run = makeRun({ status: 'completed' })
    const { onDownloadOriginal, onDownloadTranslation, onDelete } = await open({ latest: run })
    const actions = () => screen.findByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') })
    await userEvent.click(await actions())
    await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
    await waitFor(() => expect(onDownloadOriginal).toHaveBeenCalledWith(file))
    await userEvent.click(await actions())
    await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.downloadTranslation }))
    await waitFor(() => expect(onDownloadTranslation).toHaveBeenCalledWith(file, run))
    await userEvent.click(await actions())
    await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.delete }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(file))
  })
})
