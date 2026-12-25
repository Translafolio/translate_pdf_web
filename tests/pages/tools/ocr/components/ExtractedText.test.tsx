import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ExtractedText from '@/pages/tools/ocr/components/ExtractedText'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { makeExtraction } from '@support/factories'

type Pages = { data?: { pages: { page: number; text: string }[][] }; isPending: boolean; error: Error | null; hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => void; refetch: () => void }
type Text = { copyAll: () => void; copyPage: (page: number, text: string) => void; download: (name: string) => void; copied: 'all' | number | null; busy: 'copy' | 'download' | null; failure: { title: string; message: string } | null }

const { loaded, text, seen, useLoaded, useText } = vi.hoisted(() => {
  const loaded = {} as Pages
  const text = {} as Text
  const seen = { pages: [] as { page: { page: number; text: string }; copied: boolean; onCopy: () => void }[], more: null as null | { shown: number; total: number | null; loading: boolean; onMore: () => void } }
  return { loaded, text, seen, useLoaded: vi.fn(() => loaded), useText: vi.fn(() => text) }
})
vi.mock('@/pages/tools/ocr/hooks/useExtractedPages', () => ({ useExtractedPages: useLoaded }))
vi.mock('@/pages/tools/ocr/hooks/useExtractionText', () => ({ useExtractionText: useText }))
vi.mock('@/pages/tools/ocr/components/ExtractedPageText', () => ({
  default: (props: (typeof seen.pages)[number]) => {
    seen.pages.push(props)
    return `page-${props.page.page}${props.copied ? '-copied' : ''} `
  },
}))
vi.mock('@/pages/tools/ocr/components/MorePages', () => ({
  default: (props: NonNullable<typeof seen.more>) => {
    seen.more = props
    return 'more-pages'
  },
}))

const pages = (from: number, count: number) => Array.from({ length: count }, (_, index) => ({ page: from + index, text: `t${from + index}` }))
const extraction = makeExtraction({ id: 'ext-1', total_pages: 60 })
const show = () => render(<ExtractedText extraction={extraction} documentName="book.pdf" />)

beforeEach(() => {
  vi.clearAllMocks()
  seen.pages = []
  seen.more = null
  Object.assign(loaded, { data: { pages: [pages(1, 2)] }, isPending: false, error: null, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn() })
  Object.assign(text, { copyAll: vi.fn(), copyPage: vi.fn(), download: vi.fn(), copied: null, busy: null, failure: null })
})

describe('ExtractedText', () => {
  it('reads and copies the text of the extraction', () => {
    show()
    expect(useLoaded).toHaveBeenCalledWith('ext-1')
    expect(useText).toHaveBeenCalledWith('ext-1')
  })

  it('has a title, and shows each loaded page, over all the batches', () => {
    loaded.data = { pages: [pages(1, 2), pages(3, 1)] }
    show()
    expect(screen.getByRole('heading', { name: EXTRACTION_COPY.text })).toBeInTheDocument()
    expect(seen.pages.map((page) => page.page.page)).toEqual([1, 2, 3])
  })

  it('shows no page before anything is read', () => {
    loaded.data = undefined
    show()
    expect(seen.pages).toEqual([])
  })

  it('marks the page that was copied, and copies a page on request', async () => {
    text.copied = 2
    show()
    expect(seen.pages.map((page) => page.copied)).toEqual([false, true])
    seen.pages[1]?.onCopy()
    expect(text.copyPage).toHaveBeenCalledWith(2, 't2')
  })

  it('copies everything', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.copyAll }))
    expect(text.copyAll).toHaveBeenCalledTimes(1)
  })

  it('says everything was copied', () => {
    text.copied = 'all'
    show()
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.copied })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: EXTRACTION_COPY.copyAll })).not.toBeInTheDocument()
  })

  it('downloads the text under the name of the document', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.download }))
    expect(text.download).toHaveBeenCalledWith('book.pdf')
  })

  it('is busy while copying or downloading', () => {
    text.busy = 'copy'
    const { unmount } = show()
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.copyAll })).toBeDisabled()
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.download })).toBeEnabled()
    unmount()
    text.busy = 'download'
    show()
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.download })).toBeDisabled()
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.copyAll })).toBeEnabled()
  })

  it('announces a copy, and nothing otherwise', () => {
    const { unmount } = show()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    unmount()
    text.copied = 1
    show()
    expect(screen.getByRole('status')).toHaveTextContent(EXTRACTION_COPY.copied)
  })

  it('says why copying or downloading failed', () => {
    text.failure = { title: 'Copy failed', message: 'blocked' }
    show()
    expect(screen.getByText('Copy failed')).toBeInTheDocument()
    expect(screen.getByText('blocked')).toBeInTheDocument()
  })

  it('shows placeholders while the first pages load', () => {
    loaded.isPending = true
    loaded.data = undefined
    const { container } = show()
    expect(container.querySelectorAll('[class*="skeleton" i]').length).toBeGreaterThan(0)
  })

  it('shows no placeholders once loaded', () => {
    const { container } = show()
    expect(container.querySelectorAll('[class*="skeleton" i]')).toHaveLength(0)
  })

  it('says the first pages could not load, and tries again', async () => {
    loaded.data = undefined
    loaded.error = new Error('offline')
    show()
    expect(screen.getByText(EXTRACTION_COPY.textFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.retry }))
    expect(loaded.refetch).toHaveBeenCalledTimes(1)
    expect(loaded.fetchNextPage).not.toHaveBeenCalled()
  })

  it('says more pages could not load, and tries again for those', async () => {
    loaded.error = new Error('offline')
    loaded.hasNextPage = true
    show()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.retry }))
    expect(loaded.fetchNextPage).toHaveBeenCalledTimes(1)
    expect(loaded.refetch).not.toHaveBeenCalled()
    expect(screen.queryByText(/more-pages/)).not.toBeInTheDocument()
  })

  it('offers more pages when there are, with how many are shown and how many there are', () => {
    loaded.hasNextPage = true
    show()
    expect(screen.getByText(/more-pages/)).toBeInTheDocument()
    expect(seen.more).toMatchObject({ shown: 2, total: 60, loading: false })
    seen.more?.onMore()
    expect(loaded.fetchNextPage).toHaveBeenCalledTimes(1)
  })

  it('says more are loading', () => {
    loaded.hasNextPage = true
    loaded.isFetchingNextPage = true
    show()
    expect(seen.more?.loading).toBe(true)
  })

  it('offers no more pages when all are shown', () => {
    show()
    expect(screen.queryByText(/more-pages/)).not.toBeInTheDocument()
  })
})
