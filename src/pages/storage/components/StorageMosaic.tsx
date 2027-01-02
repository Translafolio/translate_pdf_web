import { FileText, Trash2 } from 'lucide-react'
import type { DragEvent } from 'react'
import { DOCUMENT_LABELS } from '../../../shared/constants/documentLabels'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import DocumentNameLink from '../../../shared/components/documents/DocumentNameLink'
import FileSelectionCheckbox from '../../../shared/components/documents/FileSelectionCheckbox'
import PdfThumbnail from '../../../shared/components/documents/PdfThumbnail'
import IconButton from '../../../shared/components/ui/IconButton'
import type { PdfFile } from '../../../shared/models/api'
import { formatBytes, formatDate, formatDateTime } from '../../../shared/utils/format'
import { startFileDrag } from '../../../shared/utils/files/fileDrag'
import { STORAGE_COPY } from '../constants/storageCopy'
import documentStyles from '../../../shared/components/documents/documents.styles'

const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

export type StorageMosaicProps = {
  files: PdfFile[]
  selectedFiles?: PdfFile[]
  total: number
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
  onDelete: (file: PdfFile) => void
}

/** Storage cards with a thumbnail, size share, selection and delete action. */
const StorageMosaic = ({ files, selectedFiles, total, selectedIds, onToggleSelected, onDelete }: StorageMosaicProps) => (
  <div className={documentStyles.mosaic}>
    {files.map((file) => {
      const share = total > 0 ? file.size_bytes / total : 0
      return (
        <article
          className={documentStyles.mosaicCard}
          data-selected={selectedIds?.has(file.id) ?? false}
          key={file.id}
          draggable
          onDragStart={(event: DragEvent<HTMLElement>) => startFileDrag(event.dataTransfer, file, selectedFiles)}
        >
          <div className={documentStyles.mosaicTop}>
            {onToggleSelected ? (
              <FileSelectionCheckbox
                file={file}
                checked={selectedIds?.has(file.id) ?? false}
                onChange={(checked) => onToggleSelected(file, checked)}
              />
            ) : null}
            <IconButton
              label={STORAGE_COPY.delete(file.name)}
              variant="ghost"
              size="sm"
              icon={<Trash2 />}
              onClick={() => onDelete(file)}
            />
          </div>
          <PdfThumbnail file={file} />
          <div className={documentStyles.mosaicName}>
            <span aria-hidden="true" className={documentStyles.mosaicIcon}>
              <FileText />
            </span>
            <DocumentNameLink file={file} />
          </div>
          <div className={documentStyles.mosaicDetails}>
            <span title={STORAGE_COPY.share(percentFormat.format(share))}>{formatBytes(file.size_bytes)}</span>
            <span>{DOCUMENT_LABELS.pageCount(file.page_count)}</span>
            <time dateTime={file.created_at} title={formatDateTime(file.created_at)}>
              {formatDate(file.created_at)}
            </time>
            <DocumentStatusChip run={file.latest_run} />
          </div>
        </article>
      )
    })}
  </div>
)

export default StorageMosaic
