import { Trash2 } from 'lucide-react'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import DocumentNameLink from '../../../shared/components/documents/DocumentNameLink'
import FileSelectionCheckbox from '../../../shared/components/documents/FileSelectionCheckbox'
import PdfThumbnail from '../../../shared/components/documents/PdfThumbnail'
import { startFileDrag } from '../../../shared/utils/files/fileDrag'
import documentStyles from '../../../shared/components/documents/documents.styles'
import IconButton from '../../../shared/components/ui/IconButton'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import type { PdfFile } from '../../../shared/models/api'
import { formatBytes, formatCount, formatDate, formatDateTime } from '../../../shared/utils/format'
import { STORAGE_COPY } from '../constants/storageCopy'
import styles from '../StoragePage.styles'

export type StorageTableProps = {
  files: PdfFile[]
  selectedFiles?: PdfFile[]
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
  /** The bytes of every document, so each row shows its share. */
  total: number
  onDelete: (file: PdfFile) => void
}

const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

type SizeCellProps = { file: PdfFile; total: number }

const SizeCell = ({ file, total }: SizeCellProps) => {
  const share = total > 0 ? file.size_bytes / total : 0
  return (
    <span className={styles.sizeCell} title={STORAGE_COPY.share(percentFormat.format(share))}>
      <span className={styles.sizeValue}>{formatBytes(file.size_bytes)}</span>
      <span className={styles.sizeBar} aria-hidden="true">
        <span style={{ inlineSize: `${Math.max(share * 100, 1)}%` }} />
      </span>
    </span>
  )
}

const NameCell = ({ file, selectedFiles }: { file: PdfFile; selectedFiles?: PdfFile[] }) => (
  <span
    data-file-name
    className={documentStyles.nameCell}
    draggable
    onDragStart={(event) => startFileDrag(event.dataTransfer, file, selectedFiles)}
  >
    <PdfThumbnail file={file} className={documentStyles.thumbnailMini} />
    <DocumentNameLink file={file} />
  </span>
)

type RowContext = Omit<StorageTableProps, 'files'>

const buildColumns = (
  { total, onDelete }: RowContext,
  selectedFiles?: PdfFile[],
  selectedIds?: ReadonlySet<string>,
  onToggleSelected?: (file: PdfFile, checked: boolean) => void,
): TableColumn<PdfFile>[] => [
  ...(onToggleSelected
    ? [
        {
          id: 'selection',
          header: STORAGE_COPY.columns.select,
          hideHeader: true,
          align: 'start' as const,
          cell: (file: PdfFile) => (
            <FileSelectionCheckbox
              file={file}
              checked={selectedIds?.has(file.id) ?? false}
              onChange={(checked) => onToggleSelected(file, checked)}
            />
          ),
        },
      ]
    : []),
  {
    id: 'name',
    header: STORAGE_COPY.columns.name,
    primary: true,
    cell: (file) => <NameCell file={file} selectedFiles={selectedFiles} />,
  },
  { id: 'size', header: STORAGE_COPY.columns.size, cell: (file) => <SizeCell file={file} total={total} /> },
  {
    id: 'pages',
    header: STORAGE_COPY.columns.pages,
    align: 'end',
    cell: (file) => <span className={documentStyles.muted}>{formatCount(file.page_count)}</span>,
  },
  {
    id: 'uploaded',
    header: STORAGE_COPY.columns.uploaded,
    cell: (file) => (
      <time className={documentStyles.muted} dateTime={file.created_at} title={formatDateTime(file.created_at)}>
        {formatDate(file.created_at)}
      </time>
    ),
  },
  { id: 'status', header: STORAGE_COPY.columns.status, cell: (file) => <DocumentStatusChip run={file.latest_run} /> },
  {
    id: 'actions',
    header: STORAGE_COPY.columns.actions,
    hideHeader: true,
    actions: true,
    align: 'end',
    cell: (file) => (
      <IconButton
        label={STORAGE_COPY.delete(file.name)}
        variant="ghost"
        size="sm"
        icon={<Trash2 />}
        onClick={() => onDelete(file)}
      />
    ),
  },
]

/** Every document with its size and share of the total. */
const StorageTable = ({ files, total, onDelete, selectedFiles, selectedIds, onToggleSelected }: StorageTableProps) => (
  <Table
    caption={STORAGE_COPY.caption}
    columns={buildColumns({ total, onDelete }, selectedFiles, selectedIds, onToggleSelected)}
    rows={files}
    getRowKey={(file) => file.id}
  />
)

export default StorageTable
