import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const getDocument = vi.fn()
const GlobalWorkerOptions = { workerSrc: '' }

vi.mock('pdfjs-dist', () => ({ getDocument, GlobalWorkerOptions }))
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: '/worker.mjs' }))

beforeEach(() => {
  vi.resetModules()
  getDocument.mockReset()
  GlobalWorkerOptions.workerSrc = ''
})
afterEach(() => vi.restoreAllMocks())

describe('pdfJs', () => {
  it('loads pdf.js once and points it at its worker', async () => {
    const { pdfJs } = await import('@/shared/utils/pdf/pdfjs')
    const first = await pdfJs()
    const second = await pdfJs()
    expect(first).toBe(second)
    expect(GlobalWorkerOptions.workerSrc).toBe('/worker.mjs')
  })
})

describe('openApiPdf', () => {
  it('opens the PDF as one download with the session header and bundled data files', async () => {
    const task = { promise: Promise.resolve({}) }
    getDocument.mockReturnValue(task)
    const { openApiPdf } = await import('@/shared/utils/pdf/pdfjs')
    const { BundledBinaryDataFactory } = await import('@/shared/utils/pdf/pdfBinaryData')

    expect(await openApiPdf('/files/f1/content')).toBe(task)
    expect(getDocument).toHaveBeenCalledWith({
      url: '/v1/files/f1/content',
      httpHeaders: { 'Session-Transport': 'cookie' },
      disableRange: true,
      useWorkerFetch: false,
      BinaryDataFactory: BundledBinaryDataFactory,
    })
  })
})

it('separates finished renders by version in the download URL', async () => {
  const { openApiPdf } = await import('@/shared/utils/pdf/pdfjs')
  await openApiPdf('/runs/r1/result', '2026-06-10T09:05:00Z:1')
  expect(getDocument).toHaveBeenLastCalledWith(
    expect.objectContaining({ url: '/v1/runs/r1/result?version=2026-06-10T09%3A05%3A00Z%3A1' }),
  )
  await openApiPdf('/runs/r1/result?view=1', 'updated')
  expect(getDocument).toHaveBeenLastCalledWith(
    expect.objectContaining({ url: '/v1/runs/r1/result?view=1&version=updated' }),
  )
})
