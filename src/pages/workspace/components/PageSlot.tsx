import type { PDFDocumentProxy } from 'pdfjs-dist'
import PdfPage, { type PdfPageProps } from '../../../shared/components/pdf/PdfPage'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.styles'

/** US Letter, the shape of placeholders before a page is known. */
const PLACEHOLDER_ASPECT = 11 / 8.5

export type PageSlotProps = {
  document: PDFDocumentProxy | null
  /** The page in `document`, or null when this run has no such page. */
  pageNumber: number | null
  width: number
  /** Height ÷ width to assume until the page is read. */
  aspect: number | null
  label: string
  /** A picture of the page that shows until it is drawn. */
  preview?: string | null
  /** The page number shown on the sheet's pill, in the original's numbering. */
  pill: number
  overlay?: PdfPageProps['overlay']
}

/** One sheet: the page itself, a skeleton while the PDF opens, or a note that the run skipped it. */
const PageSlot = ({ document, pageNumber, width, aspect, label, preview, pill, overlay }: PageSlotProps) => {
  const height = Math.round(width * (aspect ?? PLACEHOLDER_ASPECT))
  if (pageNumber === null) {
    return (
      <div className={styles.missingSheet} style={{ width, height }}>
        {WORKSPACE_COPY.notInRun}
      </div>
    )
  }
  if (!document) {
    return (
      <div className={styles.loadingSheet} style={{ width, height }} data-preview={Boolean(preview)} aria-busy="true">
        {preview ? <img src={preview} alt={label} /> : null}
      </div>
    )
  }
  return (
    <PdfPage document={document} pageNumber={pageNumber} width={width} aspectHint={aspect} label={label} preview={preview} overlay={overlay}>
      <span className={styles.pagePill} aria-hidden="true">
        {pill}
      </span>
    </PdfPage>
  )
}

export default PageSlot
