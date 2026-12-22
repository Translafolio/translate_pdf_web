import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useState } from 'react'
import { openApiPdf } from '../utils/pdf/pdfjs'

/** How much of a PDF has arrived. The total is null when the server doesn't tell. */
export type PdfDownload = { loaded: number; total: number | null }

type Loaded = { path: string; document: PDFDocumentProxy | null; error: unknown }

/** Whole percents, so a large file doesn't draw the page again for every chunk. */
const percentOf = ({ loaded, total }: PdfDownload) => (total ? Math.floor((loaded / total) * 100) : 0)

/**
 * Opens an API PDF with pdf.js while `path` is set, and closes it when the
 * path changes or the component leaves. `version` reopens the same path, such
 * as a translated PDF that was rendered again.
 */
export const usePdfDocument = (path: string | null, version = '') => {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [arrived, setArrived] = useState<(PdfDownload & { path: string }) | null>(null)
  const key = path ? `${path}#${version}` : null

  useEffect(() => {
    if (!path || !key) return
    let closed = false
    let destroy: (() => Promise<void>) | null = null
    void openApiPdf(path)
      .then((task) => {
        destroy = () => task.destroy()
        if (closed) return destroy()
        task.onProgress = ({ loaded: bytes, total }: { loaded: number; total?: number }) => {
          if (closed) return
          const next = { path: key, loaded: bytes, total: total || null }
          setArrived((last) => (last?.path === key && percentOf(last) === percentOf(next) ? last : next))
        }
        return task.promise.then((document) => {
          if (!closed) setLoaded({ path: key, document, error: null })
        })
      })
      .catch((error: unknown) => {
        if (!closed) setLoaded({ path: key, document: null, error })
      })
    return () => {
      closed = true
      void destroy?.()
    }
  }, [path, key])

  const current = loaded?.path === key ? loaded : null
  const isLoading = key !== null && current === null
  return {
    document: current?.document ?? null,
    error: current?.error ?? null,
    isLoading,
    /** Null unless the PDF is on its way. */
    download: isLoading ? { loaded: arrived?.path === key ? arrived.loaded : 0, total: arrived?.path === key ? arrived.total : null } : null,
  }
}
