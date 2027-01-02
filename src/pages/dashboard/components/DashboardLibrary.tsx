import PagedList from '../../../shared/components/ui/PagedList'
import { Link } from '@tanstack/react-router'
import DocumentTable from '../../../shared/components/documents/DocumentTable'
import Button from '../../../shared/components/ui/Button'
import Dropzone from '../../../shared/components/ui/Dropzone'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Panel from '../../../shared/components/ui/Panel'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useTranslatePdf } from '../../../shared/hooks/useTranslatePdf'
import type { PdfFile } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DASHBOARD_COPY } from '../constants/dashboardCopy'
import styles from '../DashboardPage.styles'
import RecentDocuments from './RecentDocuments'

const RECENT_COUNT = 6
const TABLE_COUNT = 8
const SKELETON_CARDS = 4
const SKELETON_CARD_HEIGHT = 180

export type DashboardLibraryProps = {
  /** The newest files. */
  files: PdfFile[] | undefined
  isPending: boolean
  error: Error | null
  onRetry: () => void
}

/** Recent documents and the documents table, or their loading, error and empty states. */
const DashboardLibrary = ({ files, isPending, error, onRetry }: DashboardLibraryProps) => {
  const translatePdf = useTranslatePdf()

  if (isPending) {
    return (
      <Panel title={DASHBOARD_COPY.recent}>
        <div className={styles.skeletonRow} aria-busy="true">
          {Array.from({ length: SKELETON_CARDS }, (_, card) => (
            <Skeleton key={card} height={SKELETON_CARD_HEIGHT} radius="8px" />
          ))}
        </div>
      </Panel>
    )
  }
  if (error) {
    return (
      <InlineAlert
        error={error}
        tone="danger"
        title={DASHBOARD_COPY.loadFailed}
        action={<Button onClick={onRetry}>{DASHBOARD_COPY.retry}</Button>}
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  const loaded = files as PdfFile[]
  if (loaded.length === 0) {
    return (
      <Dropzone
        className={styles.emptyLibrary}
        title={DASHBOARD_COPY.emptyTitle}
        description={DASHBOARD_COPY.emptyText}
        accept="application/pdf,.pdf"
        multiple
        onFiles={translatePdf}
      />
    )
  }
  return (
    <>
      <PagedList items={loaded} size={RECENT_COUNT} label="Recent documents">
        {(visible) => <RecentDocuments files={visible} />}
      </PagedList>
      <Panel
        title={DASHBOARD_COPY.allDocuments}
        actions={
          <Link to="/documents" className={styles.panelLink}>
            {DASHBOARD_COPY.viewAll}
          </Link>
        }
      >
        <PagedList items={loaded} size={TABLE_COUNT} label="Documents">
          {(visible) => <DocumentTable files={visible} caption={DASHBOARD_COPY.allDocuments} variant="compact" />}
        </PagedList>
      </Panel>
    </>
  )
}

export default DashboardLibrary
