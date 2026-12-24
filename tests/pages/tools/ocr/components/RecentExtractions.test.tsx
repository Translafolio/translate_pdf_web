import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import RecentExtractions from '@/pages/tools/ocr/components/RecentExtractions'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { TextExtraction } from '@/shared/models/api'
import { makeExtraction, makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

const list = (items: TextExtraction[], next_cursor: string | null = null) => ({ items, next_cursor })
const fileNamed = (name: string) => (init: { params: { path: { file_id: string } } }) => makeFile({ id: init.params.path.file_id, name })
const show = (routes: Parameters<typeof mockGet>[0] = {}) => {
  mockGet({ '/files/{file_id}': fileNamed('stored.pdf'), ...routes })
  return renderPage(<RecentExtractions />, { path: '/tools/ocr' })
}
const optionsOf = (changes: Partial<TextExtraction['options']>) => ({ ...makeExtraction().options, ...changes })
const hrefs = () => [...document.querySelectorAll('a[href^="/tools/ocr/"]')].map((link) => link.getAttribute('href'))

describe('RecentExtractions', () => {
  it('has a title', async () => {
    await show({ '/text-extractions': list([]) })
    expect(screen.getByRole('heading', { name: OCR_COPY.recent })).toBeInTheDocument()
  })

  it('shows placeholders while they load', async () => {
    const { container } = await show({ '/text-extractions': () => new Promise(() => undefined) })
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(container.querySelectorAll('[class*="skeleton" i]')).toHaveLength(3)
  })

  it('invites a first extraction', async () => {
    await show({ '/text-extractions': list([]) })
    expect(screen.getByText(OCR_COPY.recentEmpty)).toBeInTheDocument()
    expect(screen.getByText(OCR_COPY.recentEmptyText)).toBeInTheDocument()
  })

  it('says they could not load, and tries again', async () => {
    await show({ '/text-extractions': new Failure(500) })
    expect(screen.getByText(OCR_COPY.recentFailed)).toBeInTheDocument()
    mockGet({ '/text-extractions': list([]) })
    await userEvent.click(screen.getByRole('button', { name: OCR_COPY.retry }))
    expect(await screen.findByText(OCR_COPY.recentEmpty)).toBeInTheDocument()
  })

  it('lists them in order, each linking to its text, under the name of its document', async () => {
    await show({ '/text-extractions': list([makeExtraction({ id: 'e1' }), makeExtraction({ id: 'e2' })]) })
    await waitFor(() => expect(screen.getAllByRole('link', { name: 'stored.pdf' })).toHaveLength(2))
    expect(hrefs()).toEqual(['/tools/ocr/e1', '/tools/ocr/e2'])
  })

  it('says "Document" until the name of a document is known', async () => {
    await show({ '/text-extractions': list([makeExtraction({ id: 'e1', file_id: 'file-gone' })]), '/files/{file_id}': new Failure(404, 'not_found') })
    expect(await screen.findByRole('link', { name: OCR_COPY.unknownFile })).toBeInTheDocument()
  })

  it('shows the status of each', async () => {
    await show({ '/text-extractions': list([makeExtraction({ status: 'completed' }), makeExtraction({ id: 'e2', status: 'running', completed_pages: 2, total_pages: 8 })]) })
    expect(await screen.findByText('Done')).toBeInTheDocument()
    expect(screen.getByText('Reading 25%')).toBeInTheDocument()
  })

  it('says how many pages a finished one has', async () => {
    await show({ '/text-extractions': list([makeExtraction({ status: 'completed', total_pages: 12 })]) })
    expect(await screen.findByText(OCR_COPY.pages(12), { exact: false })).toBeInTheDocument()
  })

  it('says how many pages of the total an unfinished one has read', async () => {
    await show({ '/text-extractions': list([makeExtraction({ status: 'running', completed_pages: 2, total_pages: 5 })]) })
    expect(await screen.findByText(OCR_COPY.pagesOf(2, 5), { exact: false })).toBeInTheDocument()
  })

  it('counts the pages that were chosen while the total is unknown', async () => {
    await show({ '/text-extractions': list([makeExtraction({ status: 'queued', total_pages: null, options: optionsOf({ pages: [1, 2, 3] }) })]) })
    expect(await screen.findByText(OCR_COPY.pagesOf(0, 3), { exact: false })).toBeInTheDocument()
  })

  it('says nothing of the pages while they are unknown', async () => {
    await show({ '/text-extractions': list([makeExtraction({ status: 'queued', total_pages: null, options: optionsOf({ pages: null }) })]) })
    await screen.findByRole('link', { name: 'stored.pdf' })
    expect(screen.queryByText(/page/)).not.toBeInTheDocument()
  })

  it('says when each was requested, with the exact time', async () => {
    await show({ '/text-extractions': list([makeExtraction({ created_at: '2026-06-01T10:00:00Z' })]) })
    await screen.findByRole('link', { name: 'stored.pdf' })
    const time = document.querySelector('time')
    expect(time).toHaveAttribute('datetime', '2026-06-01T10:00:00Z')
    expect(time).toHaveAttribute('title')
  })

  it('shows more of them', async () => {
    await show({ '/text-extractions': (init: { params: { query: { cursor?: string } } }) => (init.params.query.cursor ? list([makeExtraction({ id: 'e2' })]) : list([makeExtraction({ id: 'e1' })], 'next')) })
    expect(hrefs()).toEqual(['/tools/ocr/e1'])
    await userEvent.click(screen.getByRole('button', { name: OCR_COPY.showMore }))
    await waitFor(() => expect(hrefs()).toEqual(['/tools/ocr/e1', '/tools/ocr/e2']))
    expect(screen.queryByRole('button', { name: OCR_COPY.showMore })).not.toBeInTheDocument()
  })

  it('offers no more when there are none', async () => {
    await show({ '/text-extractions': list([makeExtraction()]) })
    await screen.findByRole('link', { name: 'stored.pdf' })
    expect(screen.queryByRole('button', { name: OCR_COPY.showMore })).not.toBeInTheDocument()
  })
})
