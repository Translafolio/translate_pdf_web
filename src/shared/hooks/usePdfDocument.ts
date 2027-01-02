import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useEffectEvent, useState } from 'react'
import { openApiPdf, pdfJs } from '../utils/pdf/pdfjs'

/** How much of a PDF has arrived. The total is null when the server doesn't tell. */
export type PdfDownload = { loaded: number; total: number | null }

type Loaded = { path: File | string; document: PDFDocumentProxy | null; error: unknown }

/** Whole percents, so a large file doesn't draw the page again for every chunk. */
const percentOf = ({ loaded, total }: PdfDownload) => (total ? Math.floor((loaded / total) * 100) : 0)

/**
 * Opens an API PDF with pdf.js while `path` is set, and closes it when the
 * path changes or the component leaves. `version` reopens the same path, such
 * as a translated PDF that was rendered again.
 */
export const usePdfDocument = (path: File | string | null, version = '', onPageCount?: (count: number) => void) => {
  const report = useEffectEvent((count: number) => onPageCount?.(count))
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [arrived, setArrived] = useState<(PdfDownload & { path: File | string }) | null>(null)
  const key = typeof path === 'string' && path ? `${path}#${version}` : path

  // Cleanup destroys the PDF.js worker. Forget its handle even when the
  // next view temporarily disables this path and later reopens the same URL.
  if (loaded && loaded.path !== key) setLoaded(null)
  if (arrived && arrived.path !== key) setArrived(null)

  useEffect(() => {
    if (!path || !key) return
    let closed = false
    let destroy: (() => Promise<void>) | null = null
    const loading = async () =>
      typeof path === 'string'
        ? openApiPdf(path, version)
        : Promise.all([pdfJs(), path.arrayBuffer()]).then(([pdf, data]) => pdf.getDocument({ data }))
    void loading()
      .then((task) => {
        destroy = () => task.destroy()
        if (closed) return destroy()
        task.onProgress = ({ loaded: bytes, total }: { loaded: number; total?: number }) => {
          if (closed) return
          const next = { path: key, loaded: bytes, total: total || null }
          setArrived((last) => (last?.path === key && percentOf(last) === percentOf(next) ? last : next))
        }
        return task.promise.then((document) => {
          if (!closed) {
            setLoaded({ path: key, document, error: null })
            report(document.numPages)
          }
        })
      })
      .catch((error: unknown) => {
        if (!closed) setLoaded({ path: key, document: null, error })
      })
    return () => {
      closed = true
      void destroy?.()
    }
  }, [path, key, version])

  const current = loaded?.path === key ? loaded : null
  const isLoading = key !== null && current === null
  return {
    document: current?.document ?? null,
    error: current?.error ?? null,
    isLoading,
    /** Null unless the PDF is on its way. */
    download: isLoading
      ? { loaded: arrived?.path === key ? arrived.loaded : 0, total: arrived?.path === key ? arrived.total : null }
      : null,
  }
}
