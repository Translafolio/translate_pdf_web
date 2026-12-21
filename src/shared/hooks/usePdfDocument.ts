import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useState } from 'react'
import { openApiPdf } from '../utils/pdf/pdfjs'

type Loaded = { path: string; document: PDFDocumentProxy | null; error: unknown }

/**
 * Opens an API PDF with pdf.js while `path` is set, and closes it when the
 * path changes or the component leaves. `version` reopens the same path, such
 * as a translated PDF that was rendered again.
 */
export const usePdfDocument = (path: string | null, version = '') => {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const key = path ? `${path}#${version}` : null

  useEffect(() => {
    if (!path || !key) return
    let closed = false
    let destroy: (() => Promise<void>) | null = null
    void openApiPdf(path)
      .then((task) => {
        destroy = () => task.destroy()
        if (closed) return destroy()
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
  return {
    document: current?.document ?? null,
    error: current?.error ?? null,
    isLoading: key !== null && current === null,
  }
}
