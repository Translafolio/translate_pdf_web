import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StorageMosaic from '@/pages/storage/components/StorageMosaic'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import { MB, makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'

const alpha = makeFile({
  id: 'a',
  name: 'Alpha.pdf',
  size_bytes: 1 * MB,
  page_count: 1234,
  created_at: '2026-06-01T10:00:00Z',
})
const beta = makeFile({ id: 'b', name: 'beta.pdf', size_bytes: 3 * MB, page_count: 2 })
const show = (files = [alpha, beta], total = 4 * MB) => {
  const onDelete = vi.fn()
  return renderWithRouter(<StorageMosaic files={files} total={total} onDelete={onDelete} />).then(() => onDelete)
}
vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => <div data-testid="pdf-thumbnail" /> }))

describe('StorageMosaic', () => {
  it('links each document and offers deletion without requiring selection', async () => {
    const remove = await show()
    expect(await screen.findByRole('link', { name: alpha.name })).toHaveAttribute('href', '/documents/a')
    expect(screen.getByTitle(STORAGE_COPY.share('25%'))).toHaveTextContent('1.0 MB')
    await userEvent.click(screen.getByRole('button', { name: STORAGE_COPY.delete(beta.name) }))
    expect(remove).toHaveBeenCalledWith(beta)
  })
  it('handles an empty quota', async () => {
    await show([makeFile({ size_bytes: 0 })], 0)
    expect(await screen.findByTitle(STORAGE_COPY.share('0%'))).toBeVisible()
  })

  it('starts a folder move when a document thumbnail is dragged', async () => {
    const file = makeFile({ id: 'moved', folder_id: 'from' })
    await renderWithRouter(<StorageMosaic files={[file]} total={MB} onDelete={vi.fn()} />)
    const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
    fireEvent.dragStart(screen.getByTestId('pdf-thumbnail'), { dataTransfer })
    expect(dataTransfer.setData).toHaveBeenCalledWith(FILE_DRAG_TYPE, JSON.stringify({ id: 'moved', folderId: 'from' }))
    expect(dataTransfer.effectAllowed).toBe('move')
  })

  it('drags every selected document together from mosaic mode', async () => {
    const files = [alpha, beta]
    await renderWithRouter(
      <StorageMosaic files={files} total={4 * MB} selectedFiles={files} selectedIds={new Set(['a', 'b'])} onDelete={vi.fn()} />,
    )
    const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
    fireEvent.dragStart(screen.getAllByTestId('pdf-thumbnail')[0], { dataTransfer })
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      FILE_DRAG_TYPE,
      JSON.stringify({ files: [{ id: alpha.id, folderId: alpha.folder_id }, { id: beta.id, folderId: beta.folder_id }] }),
    )
    expect(dataTransfer.setDragImage).toHaveBeenCalledOnce()
  })

  it.each([true, false])('toggles a file with initial selection %s', async (selected) => {
    const toggle = vi.fn()
    await renderWithRouter(
      <StorageMosaic
        files={[alpha]}
        total={MB}
        selectedIds={selected ? new Set([alpha.id]) : undefined}
        onToggleSelected={toggle}
        onDelete={vi.fn()}
      />,
    )
    const checkbox = await screen.findByRole('checkbox', { name: 'Select Alpha.pdf' })
    await userEvent.click(checkbox)
    expect(toggle).toHaveBeenCalledWith(alpha, !selected)
  })
})
