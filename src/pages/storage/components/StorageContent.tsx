import { HardDrive, SearchX } from 'lucide-react'
import DeleteFileDialog from '../../../shared/components/documents/DeleteFileDialog'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { PdfFile } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { STORAGE_COPY } from '../constants/storageCopy'
import styles from '../StoragePage.styles'
import StorageTable from './StorageTable'

const SKELETON_ROWS = 6
const SKELETON_ROW_HEIGHT = 52

export type StorageContentProps = {
  isPending: boolean
  error: Error | null
  rows: PdfFile[]
  /** Documents before the name filter. */
  totalCount: number
  totalBytes: number
  toDelete: PdfFile | null
  onDelete: (file: PdfFile | null) => void
  onRetry: () => void
  onClearSearch: () => void
}

/** The table, or its loading, failed, empty or no-match state. */
const StorageContent = ({
  isPending,
  error,
  rows,
  totalCount,
  totalBytes,
  toDelete,
  onDelete,
  onRetry,
  onClearSearch,
}: StorageContentProps) => {
  if (isPending) {
    return (
      <div className={styles.skeletonRows} aria-busy="true">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} height={SKELETON_ROW_HEIGHT} radius="var(--chakra-radii-md)" />
        ))}
      </div>
    )
  }
  if (error) {
    return (
      <InlineAlert
        error={error}
        tone="danger"
        title={STORAGE_COPY.loadFailed}
        action={
          <Button size="sm" onClick={onRetry}>
            {STORAGE_COPY.retry}
          </Button>
        }
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (totalCount === 0) {
    return <EmptyState icon={<HardDrive />} title={STORAGE_COPY.emptyTitle} description={STORAGE_COPY.emptyText} />
  }
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title={STORAGE_COPY.noMatchesTitle}
        description={STORAGE_COPY.noMatchesText}
        action={<Button onClick={onClearSearch}>{STORAGE_COPY.clearSearch}</Button>}
      />
    )
  }
  return (
    <>
      <StorageTable files={rows} total={totalBytes} onDelete={onDelete} />
      <DeleteFileDialog file={toDelete} onClose={() => onDelete(null)} />
    </>
  )
}

export default StorageContent
