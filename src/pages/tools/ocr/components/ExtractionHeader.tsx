import { Link } from '@tanstack/react-router'
import { FileText, Languages, X } from 'lucide-react'
import StatusChip from '../../../../shared/components/documents/StatusChip'
import Button from '../../../../shared/components/ui/Button'
import { buttonClasses } from '../../../../shared/components/ui/buttonClasses'
import type { PdfFile, TextExtraction } from '../../../../shared/models/api'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'
import { isExtractionSettled } from '../utils/extractionEvents'
import { extractionStatus } from '../utils/extractionStatus'
import DeleteExtractionDialog from './DeleteExtractionDialog'

export type ExtractionHeaderProps = {
  extraction: TextExtraction
  /** Null while the document loads. */
  file: PdfFile | null
  canceling: boolean
  onCancel: () => void
}

/** Tools / OCR / name, then the document's name with the status and actions. */
const ExtractionHeader = ({ extraction, file, canceling, onCancel }: ExtractionHeaderProps) => {
  const title = file?.name ?? EXTRACTION_COPY.fallbackTitle
  return (
    <header>
      <nav className={styles.breadcrumb} aria-label={EXTRACTION_COPY.breadcrumb}>
        <ol>
          <li>
            <Link to="/tools">{EXTRACTION_COPY.tools}</Link>
          </li>
          <li>
            <Link to="/tools/ocr">{EXTRACTION_COPY.ocr}</Link>
          </li>
          <li>
            <span aria-current="page" className={styles.breadcrumbName}>
              {title}
            </span>
          </li>
        </ol>
      </nav>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{title}</h1>
        <StatusChip status={extractionStatus(extraction)} />
        <div className={styles.titleActions}>
          {isExtractionSettled(extraction) ? null : (
            <Button leadingIcon={<X />} loading={canceling} onClick={onCancel}>
              {EXTRACTION_COPY.cancel}
            </Button>
          )}
          <Link to="/documents/$fileId" params={{ fileId: extraction.file_id }} className={buttonClasses()}>
            <FileText aria-hidden="true" size={18} />
            {EXTRACTION_COPY.openDocument}
          </Link>
          <Link to="/translate" search={{ file: extraction.file_id }} className={buttonClasses()}>
            <Languages aria-hidden="true" size={18} />
            {EXTRACTION_COPY.translate}
          </Link>
          {isExtractionSettled(extraction) ? <DeleteExtractionDialog extractionId={extraction.id} /> : null}
        </div>
      </div>
    </header>
  )
}

export default ExtractionHeader
