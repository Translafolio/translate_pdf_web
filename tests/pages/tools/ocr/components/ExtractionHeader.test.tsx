import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ExtractionHeader from '@/pages/tools/ocr/components/ExtractionHeader'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { PdfFile, TextExtraction } from '@/shared/models/api'
import { makeExtraction, makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

vi.mock('@/pages/tools/ocr/components/DeleteExtractionDialog', () => ({
  default: ({ extractionId }: { extractionId: string }) => `delete-${extractionId}`,
}))

const show = async (extraction: TextExtraction, file: PdfFile | null = makeFile({ name: 'book.pdf' }) as PdfFile, canceling = false) => {
  const onCancel = vi.fn()
  await renderPage(<ExtractionHeader extraction={extraction} file={file} canceling={canceling} onCancel={onCancel} />, { path: '/tools/ocr/ext-1' })
  return onCancel
}
const running = makeExtraction({ id: 'ext-1', file_id: 'file-1', status: 'running', completed_pages: 2, total_pages: 8 })
const done = makeExtraction({ id: 'ext-1', file_id: 'file-1', status: 'completed' })

describe('ExtractionHeader', () => {
  it('names the document in the title and the breadcrumb', async () => {
    await show(running)
    expect(screen.getByRole('heading', { level: 1, name: 'book.pdf' })).toBeInTheDocument()
    expect(screen.getByText('book.pdf', { selector: '[aria-current="page"]' })).toBeInTheDocument()
  })

  it('has a placeholder name until the document loads', async () => {
    await show(running, null)
    expect(screen.getByRole('heading', { level: 1, name: EXTRACTION_COPY.fallbackTitle })).toBeInTheDocument()
  })

  it('has a breadcrumb back to the tools and to OCR', async () => {
    await show(running)
    const crumbs = screen.getByRole('navigation', { name: EXTRACTION_COPY.breadcrumb })
    expect(crumbs.querySelector('a[href="/tools"]')).toHaveTextContent(EXTRACTION_COPY.tools)
    expect(crumbs.querySelector('a[href="/tools/ocr"]')).toHaveTextContent(EXTRACTION_COPY.ocr)
  })

  it('shows the status, with its progress', async () => {
    await show(running)
    expect(screen.getByText('Reading 25%')).toBeInTheDocument()
  })

  it('links to the document, and to translating it', async () => {
    await show(running)
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.openDocument })).toHaveAttribute('href', '/documents/file-1')
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.translate })).toHaveAttribute('href', '/translate?file=file-1')
  })

  it('cancels one that is not finished, and has no delete button', async () => {
    const onCancel = await show(running)
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.cancel }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(/^delete-/)).not.toBeInTheDocument()
  })

  it('is busy while canceling', async () => {
    await show(running, undefined, true)
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.cancel })).toBeDisabled()
  })

  it('offers to delete one that is finished, and no cancel', async () => {
    await show(done)
    expect(screen.getByText('delete-ext-1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: EXTRACTION_COPY.cancel })).not.toBeInTheDocument()
  })

  it.each(['failed', 'canceled'] as const)('offers to delete one that is %s', async (status) => {
    await show(makeExtraction({ id: 'ext-1', status }))
    expect(screen.getByText('delete-ext-1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: EXTRACTION_COPY.cancel })).not.toBeInTheDocument()
  })
})
