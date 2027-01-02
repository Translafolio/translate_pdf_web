import type { PDFDocumentLoadingTask } from 'pdfjs-dist'
import { API_BASE_URL, SESSION_HEADERS } from '../api/apiClient'
import { BundledBinaryDataFactory } from './pdfBinaryData'

/** pdf.js is large: it loads only when the first PDF is drawn. */
const loadPdfJs = async () => {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  return pdfjs
}

let pdfJsPromise: ReturnType<typeof loadPdfJs> | null = null

/** The pdf.js module, loaded once. */
export const pdfJs = () => {
  pdfJsPromise ??= loadPdfJs()
  return pdfJsPromise
}

/**
 * Opens an API PDF, such as `/files/{id}/content`, as one streamed download.
 * Byte ranges looked cheaper but aren't: before the first page, pdf.js checks
 * the last one, which walks the page tree one object at a time. In scans,
 * where each page object sits next to its image, that is one round trip per
 * page. Destroy the task when done.
 */
export const openApiPdf = async (path: string, version = ''): Promise<PDFDocumentLoadingTask> => {
  const pdfjs = await pdfJs()
  const query = version ? `${path.includes('?') ? '&' : '?'}version=${encodeURIComponent(version)}` : ''
  return pdfjs.getDocument({
    url: `${API_BASE_URL}${path}${query}`,
    httpHeaders: SESSION_HEADERS,
    disableRange: true,
    useWorkerFetch: false,
    BinaryDataFactory: BundledBinaryDataFactory,
  })
}
