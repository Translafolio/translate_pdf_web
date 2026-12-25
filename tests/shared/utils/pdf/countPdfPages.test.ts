import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const getDocument = vi.fn()

vi.mock('pdfjs-dist', () => ({ getDocument, GlobalWorkerOptions: { workerSrc: '' } }))
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: '/worker.mjs' }))

beforeEach(() => {
  vi.resetModules()
  getDocument.mockReset()
})
afterEach(() => vi.restoreAllMocks())

describe('countPdfPages', () => {
  const file = (text = '%PDF') => new File([text], 'a.pdf')

  it('counts the pages and frees the document', async () => {
    const destroy = vi.fn().mockResolvedValue(undefined)
    getDocument.mockReturnValue({ promise: Promise.resolve({ numPages: 7 }), destroy })
    const { countPdfPages } = await import('@/shared/utils/pdf/countPdfPages')
    expect(await countPdfPages(file())).toBe(7)
    expect(destroy).toHaveBeenCalledTimes(1)
  })

  it('gives null for a PDF that cannot be opened, and still frees it', async () => {
    const destroy = vi.fn().mockResolvedValue(undefined)
    getDocument.mockReturnValue({ promise: Promise.reject(new Error('bad pdf')), destroy })
    const { countPdfPages } = await import('@/shared/utils/pdf/countPdfPages')
    expect(await countPdfPages(file())).toBeNull()
    expect(destroy).toHaveBeenCalledTimes(1)
  })

  it('gives null when pdf.js cannot load', async () => {
    vi.doMock('@/shared/utils/pdf/pdfjs', () => ({ pdfJs: () => Promise.reject(new Error('no pdf.js')) }))
    const { countPdfPages } = await import('@/shared/utils/pdf/countPdfPages')
    expect(await countPdfPages(file())).toBeNull()
    vi.doUnmock('@/shared/utils/pdf/pdfjs')
  })
})
