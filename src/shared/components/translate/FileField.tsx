import { CircleAlert, FileText, X } from 'lucide-react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { PdfFile } from '../../models/api'
import { formatBytes } from '../../utils/format'
import Dropzone from '../ui/Dropzone'
import fieldStyles from '../ui/Field.module.css'
import IconButton from '../ui/IconButton'
import styles from './translate.module.css'

export type FileFieldProps = {
  /** A file the account already has. It can't be changed here. */
  stored: PdfFile | null
  upload: File | null
  onUploadChange: (file: File | null) => void
  error?: string
}

type SummaryProps = {
  name: string
  meta: string
  invalid: boolean
  onRemove?: () => void
}

const FileSummary = ({ name, meta, invalid, onRemove }: SummaryProps) => (
  <div className={styles.fileSummary} data-invalid={invalid}>
    <span className={styles.fileIcon} aria-hidden="true">
      <FileText />
    </span>
    <span className={styles.fileText}>
      <span className={styles.fileName} title={name}>
        {name}
      </span>
      <span className={styles.fileMeta}>{meta}</span>
    </span>
    {onRemove ? (
      <IconButton label={TRANSLATE_LABELS.removeFile} variant="ghost" size="sm" icon={<X />} onClick={onRemove} />
    ) : null}
  </div>
)

/** The PDF to translate: a stored file, the one chosen, or a dropzone. */
const FileField = ({ stored, upload, onUploadChange, error }: FileFieldProps) => {
  if (stored) {
    const meta = `${TRANSLATE_LABELS.pageSummary(stored.page_count)} · ${formatBytes(stored.size_bytes)}`
    return <FileSummary name={stored.name} meta={meta} invalid={false} />
  }
  return (
    <div className={fieldStyles.field}>
      {upload ? (
        <FileSummary
          name={upload.name}
          meta={formatBytes(upload.size)}
          invalid={Boolean(error)}
          onRemove={() => onUploadChange(null)}
        />
      ) : (
        <Dropzone
          title={TRANSLATE_LABELS.dropTitle}
          description={TRANSLATE_LABELS.dropHint}
          accept="application/pdf,.pdf"
          onFiles={([file]) => onUploadChange(file ?? null)}
        />
      )}
      {error ? (
        <p className={fieldStyles.error} role="alert">
          <CircleAlert size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default FileField
