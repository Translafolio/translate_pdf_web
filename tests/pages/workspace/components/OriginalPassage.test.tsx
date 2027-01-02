import { render, waitFor } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import OriginalPassage from '@/pages/workspace/components/OriginalPassage'

const draw = (getPage: () => Promise<unknown>) =>
  render(
    <OriginalPassage
      original={{ getPage } as unknown as PDFDocumentProxy}
      page={2}
      box={{ x: 10, y: 15, width: 100, height: 30 }}
      scale={2}
    />,
  )
it('clips the source page to the removed passage and releases its render task', async () => {
  const getViewport = vi.fn()
  const cancel = vi.fn()
  const view = draw(async () => ({ getViewport, render: () => ({ promise: Promise.resolve(), cancel }) }))
  await waitFor(() => expect(getViewport).toHaveBeenCalledWith({ scale: 2, rotation: 0, offsetX: -20, offsetY: -30 }))
  expect(view.container.querySelector('canvas')).toHaveAttribute('width', '200')
  view.unmount()
  expect(cancel).toHaveBeenCalledOnce()
})
it('handles missing pages and cancellation during navigation', async () => {
  const failed = draw(async () => {
    throw new Error('unavailable')
  })
  await waitFor(() => expect(failed.container.querySelector('canvas')).toHaveAttribute('hidden'))
  draw(async () => null).unmount()
  draw(async () => {
    throw new Error('released')
  }).unmount()
})
