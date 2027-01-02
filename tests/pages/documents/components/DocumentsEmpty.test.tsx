import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DocumentsEmpty, { type EmptyReason } from '@/pages/documents/components/DocumentsEmpty'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'

const open = (reason: EmptyReason) => {
  const handlers = { onShowAll: vi.fn(), onClearFilters: vi.fn(), onFile: vi.fn() }
  render(<DocumentsEmpty reason={reason} {...handlers} />)
  return handlers
}

describe('DocumentsEmpty', () => {
  it('invites a first PDF when the library is empty, and hands over all dropped PDFs', async () => {
    const { onFile } = open('library')
    expect(screen.getByText(DOCUMENTS_COPY.emptyTitle)).toBeInTheDocument()
    const files = [
      new File(['x'], 'first.pdf', { type: 'application/pdf' }),
      new File(['y'], 'second.pdf', { type: 'application/pdf' }),
    ]
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, files)
    expect(onFile).toHaveBeenCalledWith(files)
  })

  it('offers to clear the filters when nothing matches', async () => {
    const { onClearFilters } = open('filters')
    expect(screen.getByText(DOCUMENTS_COPY.noMatchTitle)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.clearFilters }))
    expect(onClearFilters).toHaveBeenCalledOnce()
  })

  it.each(['folder', 'unsorted', 'missing-folder'] as const)(
    'says why the %s shows nothing, and shows all documents',
    async (reason) => {
      const { onShowAll } = open(reason)
      expect(screen.getByText(DOCUMENTS_COPY.emptyFolders[reason].title)).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.showAll }))
      expect(onShowAll).toHaveBeenCalledOnce()
    },
  )
})
