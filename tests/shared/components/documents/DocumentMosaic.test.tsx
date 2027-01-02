import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { makeFile } from '@support/factories'
import DocumentMosaic from '@/shared/components/documents/DocumentMosaic'
import { DELETE_LABELS, DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'
import * as downloads from '@/shared/utils/api/downloadPdf'
vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <div data-testid="pdf-thumbnail" /> }))
it('shows a preview card with selection and page details', async () => {
  const file = makeFile({ page_count: 1 })
  const toggle = vi.fn()
  await renderWithRouter(<DocumentMosaic files={[file]} selectedIds={new Set([file.id])} onToggleSelected={toggle} />)
  expect(screen.getByText('1 page')).toBeVisible()
  expect(screen.getByRole('checkbox')).toBeChecked()
  await userEvent.click(screen.getByRole('checkbox'))
  expect(toggle).toHaveBeenCalledWith(file, false)
})
it('keeps file actions available without selection and asks before deleting', async () => {
  const file = makeFile({ page_count: 2 })
  vi.spyOn(downloads, 'downloadPdf').mockRejectedValue(new TypeError('offline'))
  await renderWithRouter(<DocumentMosaic files={[file]} />)
  expect(screen.getByText('2 pages')).toBeVisible()
  const open = () => userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor(file.name) }))
  await open()
  await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
  expect(await screen.findByRole('alert')).toHaveTextContent(DOCUMENT_LABELS.downloadFailed)
  await userEvent.click(screen.getByText('Dismiss'))
  await open()
  await userEvent.click(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.delete }))
  await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.cancel }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('starts a folder move when a document thumbnail is dragged', async () => {
  const file = makeFile({ id: 'moved', folder_id: 'from' })
  await renderWithRouter(<DocumentMosaic files={[file]} />)
  const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
  fireEvent.dragStart(screen.getByTestId('pdf-thumbnail'), { dataTransfer })
  expect(dataTransfer.setData).toHaveBeenCalledWith(FILE_DRAG_TYPE, JSON.stringify({ id: 'moved', folderId: 'from' }))
  expect(dataTransfer.effectAllowed).toBe('move')
})

it('drags every selected document together from mosaic mode', async () => {
  const files = [makeFile({ id: 'one', folder_id: 'from' }), makeFile({ id: 'two', folder_id: null })]
  await renderWithRouter(<DocumentMosaic files={files} selectedFiles={files} selectedIds={new Set(['one', 'two'])} />)
  const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
  fireEvent.dragStart(screen.getAllByTestId('pdf-thumbnail')[0], { dataTransfer })
  expect(dataTransfer.setData).toHaveBeenCalledWith(
    FILE_DRAG_TYPE,
    JSON.stringify({ files: [{ id: 'one', folderId: 'from' }, { id: 'two', folderId: null }] }),
  )
  expect(dataTransfer.setDragImage).toHaveBeenCalledOnce()
})
