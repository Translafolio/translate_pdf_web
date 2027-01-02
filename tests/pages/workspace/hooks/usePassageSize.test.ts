import { act, renderHook, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { usePassageSize } from '@/pages/workspace/hooks/usePassageSize'
it('reports dimensions in unrotated PDF points and forgets the old size when a page fails', async () => {
  const getViewport = vi.fn(() => ({ width: 200, height: 300 }))
  const getPage = vi.fn().mockResolvedValueOnce({ getViewport }).mockRejectedValueOnce(Error('unavailable'))
  const doc = { getPage } as unknown as PDFDocumentProxy
  const { result, rerender } = renderHook((n: number | undefined) => usePassageSize(doc, n), {
    initialProps: undefined as number | undefined,
  })
  expect(getPage).not.toHaveBeenCalled()
  rerender(1)
  await waitFor(() => expect(result.current.size).toEqual({ width: 200, height: 300 }))
  expect(getViewport).toHaveBeenCalledWith({ scale: 1, rotation: 0 })
  rerender(2)
  expect(result.current.size).toBeNull()
  await waitFor(() => expect(result.current.failed).toBe(true))
})
it('ignores a late response once the PDF has closed', async () => {
  let finish!: () => void
  const getPage = () =>
    new Promise((resolve) => {
      finish = () => resolve({ getViewport: () => ({ width: 2, height: 3 }) })
    })
  const doc = { getPage } as unknown as PDFDocumentProxy
  const { result, rerender } = renderHook((pdf: PDFDocumentProxy | null) => usePassageSize(pdf, 1), {
    initialProps: doc as PDFDocumentProxy | null,
  })
  rerender(null)
  await act(async () => finish())
  expect(result.current).toEqual({ size: null, failed: false })
})
