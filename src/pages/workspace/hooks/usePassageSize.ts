import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useState } from 'react'
import type { PageSize } from '../models/passageEditor'

type Measurement = { document: PDFDocumentProxy; number: number; size: PageSize | null }

export const usePassageSize = (document: PDFDocumentProxy | null, number: number | undefined) => {
  const [measured, setMeasured] = useState<Measurement>()
  useEffect(() => {
    if (!document || !number) return
    let stopped = false
    const report = (size: PageSize | null) => {
      if (!stopped) setMeasured({ document, number, size })
    }
    void document.getPage(number).then((page) => {
      const { width, height } = page.getViewport({ scale: 1, rotation: 0 })
      report({ width, height })
    }).catch(() => report(null))
    return () => { stopped = true }
  }, [document, number])

  const current = measured?.document === document && measured.number === number ? measured : null
  return { size: current?.size ?? null, failed: current?.size === null }
}
