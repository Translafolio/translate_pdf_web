import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useState } from 'react'

type Measured = { document: PDFDocumentProxy; aspect: number }

/**
 * Height ÷ width of the document's first page, or null until it is read.
 * Pages not drawn yet take this shape, so scroll positions hold steady.
 */
export const usePdfAspect = (document: PDFDocumentProxy | null) => {
  const [measured, setMeasured] = useState<Measured | null>(null)
  useEffect(() => {
    if (!document) return
    let stopped = false
    document
      .getPage(1)
      .then((page) => {
        const { width, height } = page.getViewport({ scale: 1 })
        if (!stopped) setMeasured({ document, aspect: height / width })
      })
      .catch(() => undefined)
    return () => {
      stopped = true
    }
  }, [document])
  return measured?.document === document ? measured.aspect : null
}
