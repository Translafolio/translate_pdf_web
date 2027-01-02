import { FileText } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import type { PdfFile, Run } from '../../models/api'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { UI_LABELS } from '../../constants/uiLabels'
import { useDocumentDownloads } from '../../hooks/useFileActions'
import { startFileDrag } from '../../utils/files/fileDrag'
import { useLiveRun } from '../../hooks/useRuns'
import { formatBytes, formatDate, formatDateTime } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'
import DeleteFileDialog from './DeleteFileDialog'
import DocumentActionsMenu from './DocumentActionsMenu'
import DocumentNameLink from './DocumentNameLink'
import FileSelectionCheckbox from './FileSelectionCheckbox'
import PdfThumbnail from './PdfThumbnail'
import styles from './documents.styles'

export type DocumentMosaicProps = {
  files: PdfFile[]
  selectedFiles?: PdfFile[]
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
}

type CardProps = {
  file: PdfFile
  selectedFiles?: PdfFile[]
  selected: boolean
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
  onDownloadOriginal: (file: PdfFile) => void
  onDownloadTranslation: (file: PdfFile, run: Run) => void
  onDelete: (file: PdfFile) => void
}

const DocumentCard = ({
  file,
  selectedFiles,
  selected,
  onToggleSelected,
  onDownloadOriginal,
  onDownloadTranslation,
  onDelete,
}: CardProps) => {
  const run = useLiveRun(file)
  return (
    <article
      className={styles.mosaicCard}
      data-selected={selected}
      draggable
      onDragStart={(event: DragEvent<HTMLElement>) => startFileDrag(event.dataTransfer, file, selectedFiles)}
    >
      <div className={styles.mosaicTop}>
        {onToggleSelected ? (
          <FileSelectionCheckbox
            file={file}
            checked={selected}
            onChange={(checked) => onToggleSelected(file, checked)}
          />
        ) : null}
        <DocumentActionsMenu
          file={file}
          run={run}
          onDownloadOriginal={onDownloadOriginal}
          onDownloadTranslation={onDownloadTranslation}
          onDelete={onDelete}
        />
      </div>
      <PdfThumbnail file={file} />
      <div className={styles.mosaicName}>
        <span aria-hidden="true" className={styles.mosaicIcon}>
          <FileText />
        </span>
        <DocumentNameLink file={file} />
      </div>
      <div className={styles.mosaicDetails}>
        <span>{DOCUMENT_LABELS.pageCount(file.page_count)}</span>
        <span>{formatBytes(file.size_bytes)}</span>
        <span>{DOCUMENT_LABELS.pagesOf(file.translated_pages, file.page_count)} translated</span>
        <time dateTime={file.created_at} title={formatDateTime(file.created_at)}>
          {formatDate(file.created_at)}
        </time>
      </div>
    </article>
  )
}

/** Document cards with thumbnails, selection and the same actions as the list. */
const DocumentMosaic = ({ files, selectedFiles, selectedIds, onToggleSelected }: DocumentMosaicProps) => {
  const downloads = useDocumentDownloads()
  const [toDelete, setToDelete] = useState<PdfFile | null>(null)

  return (
    <>
      {downloads.error ? (
        <InlineAlert
          details={downloads.details}
          tone="danger"
          title={DOCUMENT_LABELS.downloadFailed}
          action={
            <Button size="sm" variant="ghost" onClick={downloads.clearError}>
              {UI_LABELS.dismiss}
            </Button>
          }
        >
          {downloads.error}
        </InlineAlert>
      ) : null}
      <div className={styles.mosaic}>
        {files.map((file) => (
          <DocumentCard
            key={file.id}
            file={file}
            selectedFiles={selectedFiles}
            selected={selectedIds?.has(file.id) ?? false}
            onToggleSelected={onToggleSelected}
            onDownloadOriginal={downloads.original}
            onDownloadTranslation={downloads.translation}
            onDelete={setToDelete}
          />
        ))}
      </div>
      <DeleteFileDialog file={toDelete} onClose={() => setToDelete(null)} />
    </>
  )
}

export default DocumentMosaic
