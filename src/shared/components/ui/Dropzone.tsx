import { FileUp } from 'lucide-react'
import { useId, useState, type DragEvent } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type DropzoneProps = {
  title: string
  description?: string
  /** Passed to the file input, such as "application/pdf". The caller still validates. */
  accept?: string
  multiple?: boolean
  disabled?: boolean
  onFiles: (files: File[]) => void
  className?: string
}

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

const Dropzone = ({
  title,
  description,
  accept,
  multiple = false,
  disabled = false,
  onFiles,
  className,
}: DropzoneProps) => {
  const inputId = useId()
  const descriptionId = `${inputId}-description`
  const [isDragging, setIsDragging] = useState(false)

  const deliver = (list: FileList | null) => {
    if (disabled || !list || list.length === 0) return
    const files = Array.from(list)
    onFiles(multiple ? files : files.slice(0, 1))
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setIsDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    deliver(event.dataTransfer.files)
  }

  return (
    <div
      className={cx(styles.dropzone, className)}
      data-dragging={isDragging}
      data-disabled={disabled}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <span className={styles.dropzoneIcon} aria-hidden="true">
        <FileUp />
      </span>
      <p className={styles.dropzoneTitle}>{title}</p>
      <p>
        <label htmlFor={inputId} className={styles.dropzoneBrowse}>
          {multiple ? UI_LABELS.dropzoneActionMultiple : UI_LABELS.dropzoneAction}
        </label>{' '}
        {multiple ? UI_LABELS.dropzoneOrMultiple : UI_LABELS.dropzoneOr}
      </p>
      {description ? (
        <p id={descriptionId} className={styles.hint}>
          {description}
        </p>
      ) : null}
      <input
        id={inputId}
        type="file"
        className="visually-hidden"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        onChange={(event) => {
          deliver(event.currentTarget.files)
          event.currentTarget.value = ''
        }}
      />
    </div>
  )
}

export default Dropzone
