import DocumentTable from '../../../shared/components/documents/DocumentTable'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'
import styles from '../DocumentsPage.styles'
import type { DocumentsSource } from '../hooks/useDocumentsSource'
import DocumentsEmpty, { type DocumentsEmptyProps } from './DocumentsEmpty'

const SKELETON_ROWS = 5
const SKELETON_ROW_HEIGHT = 56

export type DocumentsContentProps = DocumentsEmptyProps & { source: DocumentsSource }

/** Loading, error, empty and list states of the documents page. */
const DocumentsContent = ({ source, ...empty }: DocumentsContentProps) => {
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
  return <DocumentTable files={files} />
}

export default DocumentsContent
