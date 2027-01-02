import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { DELETE_LABELS, DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import type { PdfFile } from '@/shared/models/api'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'
import * as downloads from '@/shared/utils/api/downloadPdf'
import DocumentTable from '@/shared/components/documents/DocumentTable'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

const completed = makeRun({ status: 'completed' })

const detailed = (changes: Partial<PdfFile> = {}) =>
  makeFile({ size_bytes: 2048, created_at: '2026-06-01T10:00:00Z', translated_pages: 3, page_count: 10, ...changes })

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('DocumentTable', () => {
  const files = [
    detailed({ id: 'a', name: 'a.pdf', translated_pages: 10, latest_run: completed }),
    detailed({ id: 'b', name: 'b.pdf', translated_pages: 0, latest_run: null }),
  ]
  const table = (props: Partial<React.ComponentProps<typeof DocumentTable>> = {}) =>
    renderWithRouter(<DocumentTable files={files} {...props} />)

  it('lists the files with their sizes, pages and when they last ran', async () => {
    const { container } = await table()
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(3)
    expect(within(rows[1]).getByRole('link', { name: 'a.pdf' })).toHaveAttribute('href', '/documents/a')
    expect(within(rows[1]).getByText(DOCUMENT_LABELS.pagesOf(10, 10))).toHaveAttribute('data-complete', 'true')
    expect(within(rows[2]).getByText(DOCUMENT_LABELS.pagesOf(0, 10))).not.toHaveAttribute('data-complete')
    expect(within(rows[2]).getByText(DOCUMENT_LABELS.never)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: DOCUMENT_LABELS.tableCaption })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(7)
    expect(container.querySelector('span[data-file-name] > div svg')).toBeInTheDocument()
  })

  it('shows the PDF miniature in list mode when its thumbnail has loaded', async () => {
    inView = true
    thumbnail = { data: 'data:image/png;base64,page', isFetching: false }
    const { container } = await table()
    expect(container.querySelectorAll('span[data-file-name] img[src="data:image/png;base64,page"]')).toHaveLength(2)
  })

  it('shows fewer columns in the compact variant, with its own caption', async () => {
    await table({ variant: 'compact', caption: 'Recent' })
    expect(screen.getByRole('table', { name: 'Recent' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
  })

  it('starts a grouped folder move by dragging a selected file name', async () => {
    await table({ selectedFiles: files, selectedIds: new Set(files.map((file) => file.id)) })
    const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
    fireEvent.dragStart(screen.getByRole('link', { name: files[0].name }), { dataTransfer })
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      FILE_DRAG_TYPE,
      JSON.stringify({
        files: [
          { id: files[0].id, folderId: files[0].folder_id },
          { id: files[1].id, folderId: files[1].folder_id },
        ],
      }),
    )
    expect(dataTransfer.setDragImage).toHaveBeenCalledOnce()
  })

  it('downloads the original and the translation', async () => {
    const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
    await table()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('a.pdf') }))
    await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
    await waitFor(() => expect(download).toHaveBeenCalledWith('/files/a/content', 'a.pdf'))
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('a.pdf') }))
    await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.downloadTranslation }))
    await waitFor(() => expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'a (EN).pdf'))
  })

  it('says why a download failed, until it is dismissed', async () => {
    vi.spyOn(downloads, 'downloadPdf').mockRejectedValue(new TypeError('offline'))
    await table()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('a.pdf') }))
    await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
    expect(await screen.findByRole('alert')).toHaveTextContent(DOCUMENT_LABELS.downloadFailed)
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('asks before it deletes a file', async () => {
    spyApi('DELETE').mockReturnValue(apiOk(undefined))
    await table()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('b.pdf') }))
    await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.delete }))
    expect(screen.getByRole('dialog', { name: DELETE_LABELS.title })).toHaveTextContent('b.pdf')
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.cancel }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

it.each([true, false])('reports checkbox changes with the right file (selected %s)', async (selected) => {
  const file = detailed()
  const toggle = vi.fn()
  await renderWithRouter(
    <DocumentTable files={[file]} selectedIds={selected ? new Set([file.id]) : undefined} onToggleSelected={toggle} />,
  )
  await userEvent.click(screen.getByRole('checkbox'))
  expect(toggle).toHaveBeenCalledWith(file, !selected)
})
