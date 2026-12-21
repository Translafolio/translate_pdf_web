import { FolderOpen, SearchX, Sparkles } from 'lucide-react'
import DocumentTable from '../../../shared/components/documents/DocumentTable'
import Button from '../../../shared/components/ui/Button'
import Card from '../../../shared/components/ui/Card'
import Dropzone from '../../../shared/components/ui/Dropzone'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { PdfFile } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'
import styles from '../DocumentsPage.module.css'

const SKELETON_ROWS = 5
const SKELETON_ROW_HEIGHT = 56

export type DocumentsContentProps = {
  isPending: boolean
  error: Error | null
  /** The matching files loaded so far. */
  files: PdfFile[]
  /** A search, status or folder filter is on, so no files means no matches. */
  filtered: boolean
  /** A folder is chosen with no other filter, so no files means it is empty. */
  emptyFolder: boolean
  onRetry: () => void
  onClearFilters: () => void
  onShowAll: () => void
  onFile: (file: File) => void
}

/** Loading, error, empty, no-match and list states of the documents page. */
const DocumentsContent = ({
  isPending,
  error,
  files,
  filtered,
  emptyFolder,
  onRetry,
  onClearFilters,
  onShowAll,
  onFile,
}: DocumentsContentProps) => {
  if (isPending) {
    return (
      <div className={styles.skeletonRows} aria-busy="true" aria-label={DOCUMENTS_COPY.title}>
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} height={SKELETON_ROW_HEIGHT} radius="var(--radius-md)" />
        ))}
      </div>
    )
  }
  if (error) {
    return (
      <InlineAlert
        tone="danger"
        title={DOCUMENTS_COPY.loadFailed}
        action={<Button onClick={onRetry}>{DOCUMENTS_COPY.retry}</Button>}
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (files.length === 0 && !filtered) {
    return (
      <Card>
        <EmptyState icon={<Sparkles />} title={DOCUMENTS_COPY.emptyTitle} description={DOCUMENTS_COPY.emptyText} />
        <Dropzone
          title={DOCUMENTS_COPY.emptyDropTitle}
          accept="application/pdf,.pdf"
          onFiles={([file]) => {
            if (file) onFile(file)
          }}
        />
      </Card>
    )
  }
  if (files.length === 0 && emptyFolder) {
    return (
      <Card>
        <EmptyState
          icon={<FolderOpen />}
          title={DOCUMENTS_COPY.emptyFolderTitle}
          description={DOCUMENTS_COPY.emptyFolderText}
          action={<Button onClick={onShowAll}>{DOCUMENTS_COPY.showAll}</Button>}
        />
      </Card>
    )
  }
  if (files.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<SearchX />}
          title={DOCUMENTS_COPY.noMatchTitle}
          description={DOCUMENTS_COPY.noMatchText}
          action={<Button onClick={onClearFilters}>{DOCUMENTS_COPY.clearFilters}</Button>}
        />
      </Card>
    )
  }
  return <DocumentTable files={files} />
}

export default DocumentsContent
