import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StorageContent, { type StorageContentProps } from '@/pages/storage/components/StorageContent'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import { DELETE_LABELS } from '@/shared/constants/documentLabels'
import { ApiError } from '@/shared/utils/api/ApiError'
import { MB, makeFile } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const seen = vi.hoisted(() => ({ table: undefined as unknown, mosaic: undefined as unknown }))
vi.mock('@/pages/storage/components/StorageTable', () => ({
  default: (props: { files: Array<{ name: string }>; onDelete: (file: object) => void }) => {
    seen.table = props
    return <p>{`table of ${props.files.map((file) => file.name).join(', ')}`}</p>
  },
}))
vi.mock('@/pages/storage/components/StorageMosaic', () => ({
  default: (props: { files: Array<{ name: string }>; onDelete: (file: object) => void }) => {
    seen.mosaic = props
    return <p>{`mosaic of ${props.files.map((file) => file.name).join(', ')}`}</p>
  },
}))

const alpha = makeFile({ id: 'a', name: 'Alpha.pdf', size_bytes: 1 * MB })
const beta = makeFile({ id: 'b', name: 'beta.pdf', size_bytes: 3 * MB })
const show = (props: Partial<StorageContentProps> = {}) => {
  const handlers = { onDelete: vi.fn(), onRetry: vi.fn(), onClearSearch: vi.fn() }
  const rows = props.rows ?? [alpha, beta]
  const view = render(
    <StorageContent
      isPending={false}
      error={null}
      rows={rows}
      totalCount={2}
      totalBytes={4 * MB}
      toDelete={null}
      {...handlers}
      {...props}
      matchingCount={props.matchingCount ?? rows.length}
    />,
    { wrapper: createQueryWrapper().wrapper },
  )
  return { ...handlers, ...view }
}

beforeEach(() => {
  seen.table = undefined
  seen.mosaic = undefined
})

describe('StorageContent', () => {
  it('shows the table of documents, with the total for their shares', () => {
    show()
    expect(screen.getByText('table of Alpha.pdf, beta.pdf')).toBeInTheDocument()
    expect(seen.table).toMatchObject({ total: 4 * MB })
  })

  it('passes a request to delete on', () => {
    const { onDelete } = show()
    ;(seen.table as { onDelete: (file: object) => void }).onDelete(alpha)
    expect(onDelete).toHaveBeenCalledWith(alpha)
  })

  it('passes selection to the mosaic', () => {
    const onToggleSelected = vi.fn()
    show({ view: 'mosaic', selectedIds: new Set([alpha.id]), onToggleSelected })
    expect(screen.getByText('mosaic of Alpha.pdf, beta.pdf')).toBeInTheDocument()
    expect(seen.mosaic).toMatchObject({ selectedIds: new Set([alpha.id]) })
  })

  it('paginates the full sorted result into distinct pages', async () => {
    const rows = Array.from({ length: 11 }, (_, index) => makeFile({ id: `f-${index}`, name: `file-${index}.pdf` }))
    show({ rows, totalCount: rows.length, matchingCount: rows.length })
    expect((seen.table as { files: unknown[] }).files).toHaveLength(10)
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect((seen.table as { files: Array<{ name: string }> }).files.map((file) => file.name)).toEqual(['file-10.pdf'])
    expect(screen.getByRole('navigation', { name: STORAGE_COPY.caption })).toHaveTextContent('2 / 2')
  })

  it('shows placeholders while the documents load', () => {
    const { container } = show({ isPending: true, rows: [], totalCount: 0 })
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByText(STORAGE_COPY.emptyTitle)).not.toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    const { onRetry } = show({ error: new ApiError(500, null, null), rows: [], totalCount: 0 })
    expect(screen.getByText(STORAGE_COPY.loadFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: STORAGE_COPY.retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('says when nothing is stored', () => {
    show({ rows: [], totalCount: 0 })
    expect(screen.getByText(STORAGE_COPY.emptyTitle)).toBeInTheDocument()
    expect(screen.getByText(STORAGE_COPY.emptyText)).toBeInTheDocument()
  })

  it('says when no name matches, and clears the search', async () => {
    const { onClearSearch } = show({ rows: [], totalCount: 2 })
    expect(screen.getByText(STORAGE_COPY.noMatchesTitle)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: STORAGE_COPY.clearSearch }))
    expect(onClearSearch).toHaveBeenCalledTimes(1)
  })

  it('confirms deleting a document, and closes without deleting when canceled', async () => {
    const del = spyApi('DELETE')
    const { onDelete } = show({ toDelete: alpha })
    expect(await screen.findByText(DELETE_LABELS.description('Alpha.pdf'))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.cancel }))
    expect(onDelete).toHaveBeenCalledWith(null)
    expect(del).not.toHaveBeenCalled()
  })

  it('deletes the document once confirmed', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const { onDelete } = show({ toDelete: alpha })
    await userEvent.click(await screen.findByRole('button', { name: DELETE_LABELS.confirm }))
    await waitFor(() => expect(del).toHaveBeenCalledWith('/files/{file_id}', { params: { path: { file_id: 'a' } } }))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(null))
  })
})
