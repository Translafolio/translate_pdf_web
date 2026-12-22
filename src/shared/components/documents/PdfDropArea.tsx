import { FileUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { usePdfDrop } from '../../hooks/usePdfDrop'
import { useTranslatePdf } from '../../hooks/useTranslatePdf'
import styles from './documents.module.css'

/** Wraps a page so that dropping a PDF anywhere on it opens the translate page with it. */
const PdfDropArea = ({ children }: { children: ReactNode }) => {
  const { isDragging, handlers } = usePdfDrop(useTranslatePdf())

  return (
    <div className={styles.dropArea} {...handlers}>
      {children}
      {isDragging ? (
        <div className={styles.dropOverlay} aria-hidden="true">
          <FileUp />
          <p className={styles.dropTitle}>{DOCUMENT_LABELS.dropTitle}</p>
          <p className={styles.dropText}>{DOCUMENT_LABELS.dropText}</p>
        </div>
      ) : null}
    </div>
  )
}

export default PdfDropArea
