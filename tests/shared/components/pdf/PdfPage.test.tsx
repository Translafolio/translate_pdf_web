import { render, screen, waitFor } from '@testing-library/react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PdfPage from '@/shared/components/pdf/PdfPage'

let near = true
vi.mock('@/shared/hooks/useNearViewport', () => ({ useNearViewport: () => near }))

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void; reject: (error: unknown) => void }
const defer = <T,>(): Deferred<T> => {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** A page of 100 × 200 points whose drawing the test finishes by hand. */
const fakePage = () => {
  const drawing = defer<void>()
  const cancel = vi.fn()
  const render = vi.fn(() => ({ promise: drawing.promise, cancel }))
  const getViewport = vi.fn(({ scale }: { scale: number }) => ({ width: 100 * scale, height: 200 * scale }))
  return { page: { getViewport, render }, drawing, cancel, render, getViewport }
}
const documentOf = (page: unknown, ready: Promise<unknown> = Promise.resolve(page)) =>
  ({ getPage: vi.fn(() => ready) }) as unknown as PDFDocumentProxy

const sheet = (container: HTMLElement) => container.firstElementChild as HTMLElement
const canvas = (container: HTMLElement) => container.querySelector('canvas') as HTMLCanvasElement

beforeEach(() => {
  near = true
  vi.stubGlobal('devicePixelRatio', 1)
})
afterEach(() => vi.unstubAllGlobals())

describe('PdfPage', () => {
  it('only exposes aligned editor controls after the page is drawn', async () => {
    const { page, drawing } = fakePage()
    const document = documentOf(page)
    const overlay = vi.fn(() => <button type="button">Edit</button>)
    const props = { document, pageNumber: 1, width: 50, overlay, label: 'Page 1' }
    const view = render(<PdfPage {...props} />)
    expect(screen.getByRole('group', { name: 'Page 1' })).toBeVisible()
    expect(overlay).not.toHaveBeenCalled()
    drawing.resolve()
    expect(await screen.findByText('Edit')).toBeVisible()
    expect(overlay).toHaveBeenCalledWith({
      width: 100,
      height: 200,
      rotation: 0,
      scale: 0.5,
      canvas: canvas(view.container),
    })
    view.rerender(<PdfPage {...props} width={100} />)
    expect(screen.queryByText('Edit')).toBeNull()
    await screen.findByText('Edit')
    view.rerender(<PdfPage {...props} width={100} rotation={90} />)
    expect(screen.queryByText('Edit')).toBeNull()
    await screen.findByText('Edit')
    view.rerender(<PdfPage {...props} pageNumber={2} />)
    expect(screen.queryByText('Edit')).toBeNull()
    await screen.findByText('Edit')
    near = false
    view.rerender(<PdfPage {...props} pageNumber={2} />)
    expect(screen.queryByText('Edit')).toBeNull()
  })

  it('draws the page at its width, takes the height from its shape, and hides the preview', async () => {
    const { page, drawing, render: draw } = fakePage()
    const { container } = render(
      <PdfPage document={documentOf(page)} pageNumber={2} width={50} preview="data:image/png;base64,x" label="Page 2">
        child
      </PdfPage>,
    )
    expect(screen.getByRole('img', { name: 'Page 2' })).toHaveTextContent('child')
    expect(container.querySelector('img')).toBeInTheDocument()
    expect(sheet(container)).toHaveStyle({ width: '50px', height: `${Math.round(50 * (11 / 8.5))}px` })
    drawing.resolve()
    await waitFor(() => expect(container.querySelector('img')).not.toBeInTheDocument())
    expect(sheet(container)).toHaveStyle({ height: '100px' })
    expect(canvas(container)).toHaveAttribute('width', '50')
    expect(canvas(container)).toHaveAttribute('height', '100')
    expect(draw).toHaveBeenCalledWith(expect.objectContaining({ background: '#ffffff' }))
  })

  it('composes the requested rotation with the stored page rotation', async () => {
    const { page, drawing, getViewport } = fakePage()
    render(<PdfPage document={documentOf({ ...page, rotate: 90 })} pageNumber={1} width={50} rotation={270} />)
    drawing.resolve()
    await waitFor(() => expect(getViewport).toHaveBeenCalledWith({ scale: 1, rotation: 0 }))
  })

  it('is hidden from screen readers without a label, and uses the hint until it is measured', () => {
    const { page } = fakePage()
    near = false
    const { container } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={100} aspectHint={1.5} />)
    expect(sheet(container)).toHaveAttribute('aria-hidden', 'true')
    expect(sheet(container)).not.toHaveAttribute('role')
    expect(sheet(container)).toHaveStyle({ height: '150px' })
  })

  it('draws nothing, and frees the bitmap, while it is far from the screen', async () => {
    const { page, getViewport } = fakePage()
    near = false
    const { container } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={50} />)
    expect(canvas(container)).toHaveAttribute('width', '0')
    expect(getViewport).not.toHaveBeenCalled()
  })

  it('draws sharper on dense screens, but not more than twice', async () => {
    for (const [ratio, expected] of [
      [3, '100'],
      [0, '50'],
    ] as const) {
      vi.stubGlobal('devicePixelRatio', ratio)
      const { page, drawing } = fakePage()
      const { container, unmount } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={50} />)
      drawing.resolve()
      await waitFor(() => expect(canvas(container)).toHaveAttribute('width', expected))
      unmount()
    }
  })

  it('marks the sheet when drawing failed, and draws again when it can', async () => {
    const { page, drawing } = fakePage()
    const { container, rerender } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={50} />)
    drawing.reject(new Error('broken'))
    await waitFor(() => expect(sheet(container)).toHaveAttribute('data-failed', 'true'))
    const again = fakePage()
    again.drawing.resolve()
    rerender(<PdfPage document={documentOf(again.page)} pageNumber={1} width={50} />)
    await waitFor(() => expect(sheet(container)).not.toHaveAttribute('data-failed'))
  })

  it('does not call a canceled drawing a failure', async () => {
    const { page, drawing } = fakePage()
    const { container } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={50} />)
    const cancelled = new Error('cancelled')
    cancelled.name = 'RenderingCancelledException'
    drawing.reject(cancelled)
    await waitFor(() => expect(drawing.promise).rejects.toBe(cancelled))
    await Promise.resolve()
    expect(sheet(container)).not.toHaveAttribute('data-failed')
  })

  it('cancels a drawing under way when the page leaves, and ignores what comes after', async () => {
    const { page, drawing, cancel } = fakePage()
    const { container, unmount } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={50} preview="p" />)
    await waitFor(() => expect(page.render).toHaveBeenCalled())
    unmount()
    expect(cancel).toHaveBeenCalled()
    drawing.resolve()
    await Promise.resolve()
    expect(container.querySelector('img')).not.toBeInTheDocument()
  })

  it('ignores the page and the error that arrive after it left', async () => {
    const ready = defer<unknown>()
    const { page } = fakePage()
    const doc = documentOf(page, ready.promise)
    const { unmount } = render(<PdfPage document={doc} pageNumber={1} width={50} />)
    await waitFor(() => expect(doc.getPage).toHaveBeenCalled())
    unmount()
    ready.resolve(page)
    await Promise.resolve()
    expect(page.getViewport).not.toHaveBeenCalled()

    const failing = defer<unknown>()
    const second = render(<PdfPage document={documentOf(page, failing.promise)} pageNumber={1} width={50} />)
    await Promise.resolve()
    second.unmount()
    failing.reject(new Error('late'))
    await Promise.resolve()
  })
})

it('samples JPEG compression at the chosen quality', async () => {
  const sample = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,abc')
  const { page, drawing } = fakePage()
  const { container } = render(<PdfPage document={documentOf(page)} pageNumber={1} width={120} sampleQuality={0.45} />)
  drawing.resolve()
  await waitFor(() => expect(container.querySelector('img')).toHaveAttribute('src', 'data:image/jpeg;base64,abc'))
  expect(sample).toHaveBeenCalledWith('image/jpeg', 0.45)
  sample.mockRestore()
})
