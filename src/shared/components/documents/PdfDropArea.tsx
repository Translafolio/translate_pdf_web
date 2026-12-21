import { FileUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { usePdfDrop } from '../../hooks/usePdfDrop'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import styles from './documents.module.css'

/** Wraps a page so that dropping a PDF anywhere on it opens the translate dialog. */
const PdfDropArea = ({ children }: { children: ReactNode }) => {
  const show = useTranslateDialog((state) => state.show)
  const { isDragging, handlers } = usePdfDrop((file) => show({ kind: 'upload', file }))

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
