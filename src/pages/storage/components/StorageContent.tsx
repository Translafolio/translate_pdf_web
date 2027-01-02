import { HardDrive, SearchX } from 'lucide-react'
import type { LibraryView } from '../../../app/searchParams'
import DeleteFileDialog from '../../../shared/components/documents/DeleteFileDialog'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import PagedList from '../../../shared/components/ui/PagedList'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { PdfFile } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { STORAGE_COPY } from '../constants/storageCopy'
import styles from '../StoragePage.styles'
import StorageMosaic from './StorageMosaic'
import StorageTable from './StorageTable'

const SKELETON_ROWS = 6
const SKELETON_ROW_HEIGHT = 52

export type StorageContentProps = {
  isPending: boolean
  error: Error | null
  rows: PdfFile[]
  /** Documents before the name filter. */
  totalCount: number
  matchingCount: number
  totalBytes: number
  view?: LibraryView
  pageKey?: string
  selectedFiles?: PdfFile[]
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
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
  matchingCount,
  totalBytes,
  view = 'list',
  pageKey = 'storage',
  selectedFiles,
  selectedIds,
  onToggleSelected,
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
  if (matchingCount === 0) {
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
      <PagedList key={pageKey} items={rows} label={STORAGE_COPY.caption}>
        {(pageRows) =>
          view === 'mosaic' ? (
            <StorageMosaic
              files={pageRows}
              total={totalBytes}
              selectedFiles={selectedFiles}
              selectedIds={selectedIds}
              onToggleSelected={onToggleSelected}
              onDelete={onDelete}
            />
          ) : (
            <StorageTable
              files={pageRows}
              total={totalBytes}
              selectedFiles={selectedFiles}
              selectedIds={selectedIds}
              onToggleSelected={onToggleSelected}
              onDelete={onDelete}
            />
          )
        }
      </PagedList>
      <DeleteFileDialog file={toDelete} onClose={() => onDelete(null)} />
    </>
  )
}

export default StorageContent
