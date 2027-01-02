import { CircleAlert, FileText, X } from 'lucide-react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { PdfFile } from '../../models/api'
import { formatBytes } from '../../utils/format'
import FilePreview from '../pdf/FilePreview'
import Dropzone from '../ui/Dropzone'
import fieldStyles from '../ui/Field.styles'
import IconButton from '../ui/IconButton'
import styles from './translate.styles'

export type FileFieldProps = {
  /** A file the account already has. It can't be changed here. */
  stored: PdfFile | null
  upload: File | null
  onUploadChange: (file: File | null) => void
  onPageCount?: (count: number) => void
  locked?: boolean
  onBatch?: (files: File[]) => void
  error?: string
  /** What the dropzone asks for, when it takes more than a PDF. */
  drop?: { title: string; hint: string; accept: string }
}

const PDF_DROP = {
  title: TRANSLATE_LABELS.dropTitle,
  hint: TRANSLATE_LABELS.dropHint,
  accept: 'application/pdf,.pdf',
}

type SummaryProps = {
  preview?: React.ReactNode
  name: string
  meta: string
  invalid: boolean
  onRemove?: () => void
}

const FileSummary = ({ preview, name, meta, invalid, onRemove }: SummaryProps) => (
  <div className={styles.fileSummary} data-invalid={invalid}>
    {preview ?? (
      <span className={styles.fileIcon} aria-hidden="true">
        <FileText />
      </span>
    )}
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

/** The file to work on: a stored one, the one chosen, or a dropzone. */
const FileField = ({
  stored,
  upload,
  onUploadChange,
  onPageCount,
  onBatch,
  locked,
  error,
  drop = PDF_DROP,
}: FileFieldProps) => {
  if (stored) {
    const meta = `${TRANSLATE_LABELS.pageSummary(stored.page_count)} · ${formatBytes(stored.size_bytes)}`
    return <FileSummary name={stored.name} meta={meta} invalid={false} />
  }
  return (
    <div className={fieldStyles.field}>
      {upload ? (
        <FileSummary
          preview={<FilePreview file={upload} onPageCount={onPageCount} />}
          name={upload.name}
          meta={formatBytes(upload.size)}
          invalid={Boolean(error)}
          onRemove={locked ? undefined : () => onUploadChange(null)}
        />
      ) : (
        <Dropzone
          title={drop.title}
          description={onBatch ? TRANSLATE_LABELS.queueHint : drop.hint}
          accept={drop.accept}
          multiple={Boolean(onBatch)}
          onFiles={(files) => (files.length > 1 && onBatch ? onBatch(files) : onUploadChange(files[0]))}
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
