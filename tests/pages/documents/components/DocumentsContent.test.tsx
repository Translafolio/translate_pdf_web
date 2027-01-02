import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import DocumentsContent, { type DocumentsContentProps } from '@/pages/documents/components/DocumentsContent'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => null }))
const seen = vi.hoisted(() => ({ mosaic: undefined as unknown }))
vi.mock('@/shared/components/documents/DocumentMosaic', () => ({
  default: (props: { files: Array<{ name: string }> }) => {
    seen.mosaic = props
    return <p>mosaic view</p>
  },
}))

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
  return renderWithRouter(
    <DocumentsContent
      source={source()}
      reason="library"
      onShowAll={vi.fn()}
      onClearFilters={vi.fn()}
      onFile={vi.fn()}
      {...props}
    />,
  )
}

describe('DocumentsContent', () => {
  it('lists the documents', async () => {
    await open()
    expect(screen.getByText('alpha.pdf')).toBeInTheDocument()
  })

  it('shows distinct pages after another cursor page is loaded', async () => {
    const files = Array.from({ length: 11 }, (_, index) => makeFile({ id: `file-${index}`, name: `file-${index}.pdf` }))
    await open({ source: source({ files }), pageKey: 'library' })
    expect(screen.getByText('file-0.pdf')).toBeInTheDocument()
    expect(screen.queryByText('file-10.pdf')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('file-10.pdf')).toBeInTheDocument()
    expect(screen.queryByText('file-0.pdf')).not.toBeInTheDocument()
    expect(screen.getByLabelText(DOCUMENTS_COPY.title)).toHaveTextContent('2 / 2')
  })

  it('shows the mosaic when selected', async () => {
    await open({ view: 'mosaic' })
    expect(screen.getByText('mosaic view')).toBeInTheDocument()
    expect(seen.mosaic).toMatchObject({ files: [{ name: 'alpha.pdf' }] })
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
