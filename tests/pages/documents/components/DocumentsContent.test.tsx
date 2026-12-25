import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import DocumentsContent, { type DocumentsContentProps } from '@/pages/documents/components/DocumentsContent'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'

const source = (changes: Partial<DocumentsContentProps['source']> = {}): DocumentsContentProps['source'] => ({
  isPending: false,
  error: null,
  files: [makeFile({ name: 'alpha.pdf' })],
  hasMore: false,
  isFetchingMore: false,
  loadMore: vi.fn(),
  refetch: vi.fn(),
  ...changes,
})
const open = (props: Partial<DocumentsContentProps> = {}) => {
  mockGet()
  return renderWithRouter(<DocumentsContent source={source()} reason="library" onShowAll={vi.fn()} onClearFilters={vi.fn()} onFile={vi.fn()} {...props} />)
}

describe('DocumentsContent', () => {
  it('lists the documents', async () => {
    await open()
    expect(screen.getByText('alpha.pdf')).toBeInTheDocument()
  })

  it('shows placeholders while the first page loads', async () => {
    await open({ source: source({ isPending: true, files: [] }) })
    expect(screen.getByLabelText(DOCUMENTS_COPY.title, { selector: '[aria-busy]' })).toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    const refetch = vi.fn()
    await open({ source: source({ error: new Error('x'), files: [], refetch }) })
    expect(screen.getByText(DOCUMENTS_COPY.loadFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.retry }))
    expect(refetch).toHaveBeenCalledOnce()
  })

  it('says why there are none', async () => {
    await open({ source: source({ files: [] }), reason: 'filters' })
    expect(screen.getByText(DOCUMENTS_COPY.noMatchTitle)).toBeInTheDocument()
  })

  it('says when the folder is missing, whatever else is going on', async () => {
    await open({ source: source({ isPending: true, files: [] }), reason: 'missing-folder' })
    expect(screen.getByText(DOCUMENTS_COPY.emptyFolders['missing-folder'].title)).toBeInTheDocument()
    expect(document.querySelector('[aria-busy]')).toBeNull()
  })
})
