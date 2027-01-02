import { render, screen, waitFor } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import FilePreview from '@/shared/components/pdf/FilePreview'
import * as pdfjs from '@/shared/utils/pdf/pdfjs'
vi.mock('@/shared/components/pdf/PdfPage', () => ({
  default: ({ pageNumber }: { pageNumber: number }) => <p>Preview {pageNumber}</p>,
}))
it('opens a local PDF once, reports its count and releases it on replacement', async () => {
  const destroy = vi.fn()
  const getDocument = vi.fn(() => ({ promise: Promise.resolve({ numPages: 3 }), destroy }))
  vi.spyOn(pdfjs, 'pdfJs').mockResolvedValue({ getDocument } as never)
  const count = vi.fn()
  const file = new File(['x'], 'a.pdf')
  const view = render(<FilePreview file={file} onPageCount={count} />)
  expect(await screen.findByText('Preview 1')).toBeInTheDocument()
  expect(count).toHaveBeenCalledWith(3)
  view.rerender(<FilePreview file={new File(['x'], 'scan.png', { type: 'image/png' })} />)
  expect(destroy).toHaveBeenCalledOnce()
  await waitFor(() => expect(view.container.querySelector('img')?.src).toContain('data:image/png'))
})
