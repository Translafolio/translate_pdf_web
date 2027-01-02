import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PdfSourcePreview from '@/pages/tools/pdf/components/PdfSourcePreview'
import { usePdfDocument } from '@/shared/hooks/usePdfDocument'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import type { PdfToolId, PdfToolSettings } from '@/pages/tools/pdf/models/pdfTool'
vi.mock('@/shared/hooks/usePdfDocument', () => ({ usePdfDocument: vi.fn() }))
vi.mock('@/shared/components/pdf/PdfPage', () => ({
  default: ({ pageNumber, rotation }: { pageNumber: number; rotation: number }) => (
    <span>
      Rendered {pageNumber} at {rotation}
    </span>
  ),
}))
const settings: PdfToolSettings = { text: '1-2, 3', level: 'medium', angle: '90', turn: 'all' }
const mockPdf = (count = 3) =>
  vi.mocked(usePdfDocument).mockReturnValue({
    document: { numPages: count } as PDFDocumentProxy,
    error: null,
    isLoading: false,
    download: null,
  })
const show = (tool: PdfToolId = 'merge', changes: Partial<PdfToolSettings> = {}) =>
  render(<PdfSourcePreview path="/file" name="sample.pdf" tool={tool} settings={{ ...settings, ...changes }} />)
beforeEach(() => mockPdf())
describe('PdfSourcePreview', () => {
  it('shows loading, failure and unavailable-document states', () => {
    vi.mocked(usePdfDocument).mockReturnValue({ document: null, error: null, isLoading: true, download: null })
    const view = show()
    expect(screen.getByRole('status')).toHaveTextContent('Loading preview')
    vi.mocked(usePdfDocument).mockReturnValue({
      document: null,
      error: new Error('bad'),
      isLoading: false,
      download: null,
    })
    view.rerender(<PdfSourcePreview path="/file" name="sample.pdf" tool="merge" settings={settings} />)
    expect(screen.getByRole('status')).toHaveTextContent('Preview unavailable')
    vi.mocked(usePdfDocument).mockReturnValue({ document: null, error: null, isLoading: false, download: null })
    view.rerender(<PdfSourcePreview path="/file" name="sample.pdf" tool="merge" settings={settings} />)
    expect(screen.getByRole('status')).toHaveTextContent('Preview unavailable')
  })
  it('shows valid page order and explains validation failures', () => {
    const view = show('reorder', { text: '3, 2, 1' })
    expect(screen.getAllByText(/Rendered/).map((element) => element.textContent)).toEqual([
      'Rendered 3 at 0',
      'Rendered 2 at 0',
      'Rendered 1 at 0',
    ])
    view.rerender(
      <PdfSourcePreview path="/file" name="sample.pdf" tool="reorder" settings={{ ...settings, text: '' }} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Enter at least one page')
  })
  it('labels independent split files and shows selected rotations', () => {
    const view = show('split')
    expect(screen.getByText('PDF 2 · Page 3')).toBeInTheDocument()
    view.rerender(<PdfSourcePreview path="/file" name="sample.pdf" tool="rotate" settings={settings} />)
    expect(screen.getByText('Page 1 · 90°')).toBeInTheDocument()
  })
  it('does not imply the original preview has been compressed', () => {
    show('compress')
    expect(screen.getByText(/no size reduction is guaranteed/)).toBeInTheDocument()
  })
  it('paginates large output previews without dropping pages', async () => {
    mockPdf(25)
    const view = show()
    expect(screen.getAllByText(/Rendered/)).toHaveLength(12)
    expect(screen.getByRole('button', { name: 'Previous preview pages' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Next preview pages' }))
    expect(screen.getByText('Rendered 13 at 0')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next preview pages' }))
    expect(screen.getByText('Rendered 25 at 0')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next preview pages' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Previous preview pages' }))
    expect(screen.getByText('Rendered 13 at 0')).toBeInTheDocument()
    view.rerender(
      <PdfSourcePreview path="/file" name="sample.pdf" tool="extract" settings={{ ...settings, text: '1-3' }} />,
    )
    expect(screen.getAllByText(/Rendered/)).toHaveLength(3)
    expect(screen.getByText('Rendered 1 at 0')).toBeInTheDocument()
  })
})
it('makes the original order editable and moves pages across preview windows', async () => {
  mockPdf(13)
  const change = vi.fn()
  const view = render(
    <PdfSourcePreview
      path="/doc"
      name="test.pdf"
      tool="reorder"
      settings={{ ...settings, text: '' }}
      onChange={change}
    />,
  )
  await userEvent.click(screen.getByLabelText('Move page 12 down'))
  expect(change).toHaveBeenCalledWith({ ...settings, text: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 12' })
  view.rerender(
    <PdfSourcePreview
      path="/doc"
      name="test.pdf"
      tool="reorder"
      settings={change.mock.calls[0][0]}
      onChange={change}
    />,
  )
  await userEvent.click(screen.getByLabelText('Move page 12 up'))
  expect(change).toHaveBeenLastCalledWith({ ...settings, text: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13' })
})
