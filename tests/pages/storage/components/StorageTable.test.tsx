import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StorageTable from '@/pages/storage/components/StorageTable'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import { MB, makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'

let inView = false
let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))
vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
})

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
  return renderWithRouter(<StorageTable files={files} total={total} onDelete={onDelete} />).then(() => onDelete)
}
const row = (name: string) => within(screen.getByRole('row', { name: new RegExp(name) }))

vi.mock('@/shared/components/documents/DocumentStatusChip', () => ({ default: () => <span>status</span> }))

describe('StorageTable', () => {
  it('lists each document with a link to it, its size, pages and upload date', async () => {
    await show()
    const table = await screen.findByRole('table', { name: STORAGE_COPY.caption })
    expect(table).toBeInTheDocument()
    const name = row('Alpha.pdf').getByRole('link', { name: 'Alpha.pdf' })
    expect(name).toHaveAttribute('href', '/documents/a')
    expect(row('Alpha.pdf').getByText('1.0 MB')).toBeInTheDocument()
    expect(row('Alpha.pdf').getByText('1,234')).toBeInTheDocument()
    expect(row('Alpha.pdf').getByText('Jun 1, 2026')).toHaveAttribute('datetime', alpha.created_at)
    expect(row('Alpha.pdf').getByText('status')).toBeInTheDocument()
    expect(name.parentElement?.querySelector('div svg')).toBeInTheDocument()
  })

  it('shows the PDF miniature in list mode when its thumbnail has loaded', async () => {
    inView = true
    thumbnail = { data: 'data:image/png;base64,page', isFetching: false }
    await show()
    expect(document.querySelectorAll('span[data-file-name] img[src="data:image/png;base64,page"]')).toHaveLength(2)
  })

  it('shows each document’s share of the total', async () => {
    await show()
    expect(await screen.findByTitle(STORAGE_COPY.share('25%'))).toBeInTheDocument()
    expect(screen.getByTitle(STORAGE_COPY.share('75%'))).toBeInTheDocument()
  })

  it('starts a folder move by dragging the document name in list mode', async () => {
    await renderWithRouter(<StorageTable files={[alpha]} total={MB} onDelete={vi.fn()} />)
    const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: 'none' } as unknown as DataTransfer
    fireEvent.dragStart(screen.getByRole('link', { name: alpha.name }), { dataTransfer })
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      FILE_DRAG_TYPE,
      JSON.stringify({ id: alpha.id, folderId: alpha.folder_id }),
    )
    expect(dataTransfer.setDragImage).toHaveBeenCalledOnce()
  })

  it('shows a share of nothing when everything is empty', async () => {
    await show([makeFile({ size_bytes: 0 })], 0)
    expect(await screen.findByTitle(STORAGE_COPY.share('0%'))).toBeInTheDocument()
  })

  it('asks to delete a document', async () => {
    const onDelete = await show()
    await userEvent.click(await screen.findByRole('button', { name: STORAGE_COPY.delete('beta.pdf') }))
    expect(onDelete).toHaveBeenCalledWith(beta)
  })

  it.each([true, false])('toggles a file with initial selection %s', async (selected) => {
    const toggle = vi.fn()
    await renderWithRouter(
      <StorageTable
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
