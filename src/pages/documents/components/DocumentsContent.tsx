import type { DocumentsSearch } from '../../../app/searchParams'
import type { PdfFile } from '../../../shared/models/api'
import DocumentTable from '../../../shared/components/documents/DocumentTable'
import DocumentMosaic from '../../../shared/components/documents/DocumentMosaic'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import PagedList from '../../../shared/components/ui/PagedList'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'
import styles from '../DocumentsPage.styles'
import type { DocumentsSource } from '../hooks/useDocumentsSource'
import DocumentsEmpty, { type DocumentsEmptyProps } from './DocumentsEmpty'

const SKELETON_ROWS = 5
const SKELETON_ROW_HEIGHT = 56

export type DocumentsContentProps = DocumentsEmptyProps & {
  source: DocumentsSource
  pageKey?: string
  view?: DocumentsSearch['view']
  selectedFiles?: PdfFile[]
  selectedIds?: ReadonlySet<string>
  onToggleSelected?: (file: PdfFile, checked: boolean) => void
}

/** Loading, error, empty and list states of the documents page. */
const DocumentsContent = ({
  source,
  pageKey = 'documents',
  view = 'list',
  selectedFiles,
  selectedIds,
  onToggleSelected,
  ...empty
}: DocumentsContentProps) => {
  const { isPending, error, files, refetch } = source
  if (empty.reason === 'missing-folder') return <DocumentsEmpty {...empty} />
  if (isPending) {
    return (
      <div className={styles.skeletonRows} aria-busy="true" aria-label={DOCUMENTS_COPY.title}>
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
        title={DOCUMENTS_COPY.loadFailed}
        action={<Button onClick={refetch}>{DOCUMENTS_COPY.retry}</Button>}
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (files.length === 0) return <DocumentsEmpty {...empty} />
  return (
    <PagedList
      key={pageKey}
      items={files}
      hasMore={source.hasMore}
      loadMore={source.loadMore}
      loading={source.isFetchingMore}
      label={DOCUMENTS_COPY.title}
    >
      {(pageFiles) =>
        view === 'mosaic' ? (
          <DocumentMosaic
            files={pageFiles}
            selectedFiles={selectedFiles}
            selectedIds={selectedIds}
            onToggleSelected={onToggleSelected}
          />
        ) : (
          <DocumentTable
            files={pageFiles}
            selectedFiles={selectedFiles}
            selectedIds={selectedIds}
            onToggleSelected={onToggleSelected}
          />
        )
      }
    </PagedList>
  )
}

export default DocumentsContent
