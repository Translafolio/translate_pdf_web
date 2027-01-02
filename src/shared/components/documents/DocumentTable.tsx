import { useState, type DragEvent } from 'react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { UI_LABELS } from '../../constants/uiLabels'
import { useDocumentDownloads } from '../../hooks/useFileActions'
import { useNow } from '../../hooks/useNow'
import { useLiveRun } from '../../hooks/useRuns'
import type { PdfFile, Run } from '../../models/api'
import { formatBytes, formatCount, formatDateTime, formatRelativeTime } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'
import Table, { type TableColumn } from '../ui/Table'
import DeleteFileDialog from './DeleteFileDialog'
import DocumentActionsMenu from './DocumentActionsMenu'
import DocumentNameLink from './DocumentNameLink'
import FileSelectionCheckbox from './FileSelectionCheckbox'
import PdfThumbnail from './PdfThumbnail'
import { startFileDrag } from '../../utils/files/fileDrag'
import styles from './documents.styles'

export type DocumentTableProps = {
  files: PdfFile[]
  selectedFiles?: PdfFile[]
  caption?: string
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
  /** Compact shows only name, upload time, translated pages and actions, as on the dashboard. */
  variant?: 'full' | 'compact'
}

type RowContext = {
  now: number
  onDownloadOriginal: (file: PdfFile) => void
  onDownloadTranslation: (file: PdfFile, run: Run) => void
  onDelete: (file: PdfFile) => void
}

type RowProps = { file: PdfFile; context: RowContext }

const RelativeTime = ({ iso, now }: { iso: string; now: number }) => (
  <time className={styles.muted} dateTime={iso} title={formatDateTime(iso)}>
    {formatRelativeTime(iso, now)}
  </time>
)

const NameCell = ({ file, selectedFiles }: { file: PdfFile; selectedFiles?: PdfFile[] }) => (
  <span
    data-file-name
    className={styles.nameCell}
    draggable
    onDragStart={(event: DragEvent<HTMLSpanElement>) => startFileDrag(event.dataTransfer, file, selectedFiles)}
  >
    <PdfThumbnail file={file} className={styles.thumbnailMini} />
    <DocumentNameLink file={file} />
  </span>
)

const LastRunCell = ({ file, context }: RowProps) => {
  const run = useLiveRun(file)
  if (!run) return <span className={styles.muted}>{DOCUMENT_LABELS.never}</span>
  return <RelativeTime iso={run.created_at} now={context.now} />
}

const ActionsCell = ({ file, context }: RowProps) => (
  <DocumentActionsMenu
    file={file}
    run={useLiveRun(file)}
    onDownloadOriginal={context.onDownloadOriginal}
    onDownloadTranslation={context.onDownloadTranslation}
    onDelete={context.onDelete}
  />
)

const COMPACT_COLUMNS = new Set(['name', 'uploaded', 'translated', 'actions'])

const buildColumns = (
  context: RowContext,
  selectedFiles?: PdfFile[],
  selectedIds?: ReadonlySet<string>,
  onToggleSelected?: (file: PdfFile, checked: boolean) => void,
): TableColumn<PdfFile>[] => [
  ...(onToggleSelected
    ? [
        {
          id: 'selection',
          header: DOCUMENT_LABELS.selection,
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
    header: DOCUMENT_LABELS.name,
    primary: true,
    cell: (file) => <NameCell file={file} selectedFiles={selectedFiles} />,
  },
  {
    id: 'pages',
    header: DOCUMENT_LABELS.pages,
    align: 'end',
    cell: (file) => <span className={styles.muted}>{formatCount(file.page_count)}</span>,
  },
  {
    id: 'size',
    header: DOCUMENT_LABELS.size,
    align: 'end',
    cell: (file) => <span className={styles.muted}>{formatBytes(file.size_bytes)}</span>,
  },
  {
    id: 'uploaded',
    header: DOCUMENT_LABELS.uploaded,
    cell: (file) => <RelativeTime iso={file.created_at} now={context.now} />,
  },
  { id: 'last-run', header: DOCUMENT_LABELS.lastRun, cell: (file) => <LastRunCell file={file} context={context} /> },
  {
    id: 'translated',
    header: DOCUMENT_LABELS.translatedPages,
    cell: (file) => (
      <span className={styles.translatedPages} data-complete={file.translated_pages === file.page_count || undefined}>
        {DOCUMENT_LABELS.pagesOf(file.translated_pages, file.page_count)}
      </span>
    ),
  },
  {
    id: 'actions',
    header: DOCUMENT_LABELS.actions,
    hideHeader: true,
    actions: true,
    align: 'end',
    cell: (file) => <ActionsCell file={file} context={context} />,
  },
]

/** Files with how much of each is translated, and row actions. Becomes cards on narrow containers. */
const DocumentTable = ({
  files,
  selectedFiles,
  caption = DOCUMENT_LABELS.tableCaption,
  variant = 'full',
  selectedIds,
  onToggleSelected,
}: DocumentTableProps) => {
  const now = useNow()
  const downloads = useDocumentDownloads()
  const [toDelete, setToDelete] = useState<PdfFile | null>(null)
  const allColumns = buildColumns(
    {
      now,
      onDownloadOriginal: downloads.original,
      onDownloadTranslation: downloads.translation,
      onDelete: setToDelete,
    },
    selectedFiles,
    selectedIds,
    onToggleSelected,
  )
  const columns = variant === 'compact' ? allColumns.filter((column) => COMPACT_COLUMNS.has(column.id)) : allColumns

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
      <Table
        caption={caption}
        columns={columns}
        rows={files}
        getRowKey={(file) => file.id}
        density={variant === 'compact' ? 'compact' : 'regular'}
      />
      <DeleteFileDialog file={toDelete} onClose={() => setToDelete(null)} />
    </>
  )
}

export default DocumentTable
