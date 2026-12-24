import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StorageTable from '@/pages/storage/components/StorageTable'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import { MB, makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

const alpha = makeFile({ id: 'a', name: 'Alpha.pdf', size_bytes: 1 * MB, page_count: 1234, created_at: '2026-06-01T10:00:00Z' })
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
    expect(row('Alpha.pdf').getByRole('link', { name: 'Alpha.pdf' })).toHaveAttribute('href', '/documents/a')
    expect(row('Alpha.pdf').getByText('1.0 MB')).toBeInTheDocument()
    expect(row('Alpha.pdf').getByText('1,234')).toBeInTheDocument()
    expect(row('Alpha.pdf').getByText('Jun 1, 2026')).toHaveAttribute('datetime', alpha.created_at)
    expect(row('Alpha.pdf').getByText('status')).toBeInTheDocument()
  })

  it('shows each document’s share of the total', async () => {
    await show()
    expect(await screen.findByTitle(STORAGE_COPY.share('25%'))).toBeInTheDocument()
    expect(screen.getByTitle(STORAGE_COPY.share('75%'))).toBeInTheDocument()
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
})
