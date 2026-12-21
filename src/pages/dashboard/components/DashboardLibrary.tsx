import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import DocumentTable from '../../../shared/components/documents/DocumentTable'
import Button from '../../../shared/components/ui/Button'
import Card from '../../../shared/components/ui/Card'
import Dropzone from '../../../shared/components/ui/Dropzone'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Panel from '../../../shared/components/ui/Panel'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { PdfFile } from '../../../shared/models/api'
import { useTranslateDialog } from '../../../shared/stores/useTranslateDialog'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DASHBOARD_COPY } from '../constants/dashboardCopy'
import styles from '../DashboardPage.module.css'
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
  const showTranslate = useTranslateDialog((state) => state.show)

  if (isPending) {
    return (
      <Panel title={DASHBOARD_COPY.recent}>
        <div className={styles.skeletonRow} aria-busy="true">
          {Array.from({ length: SKELETON_CARDS }, (_, card) => (
            <Skeleton key={card} height={SKELETON_CARD_HEIGHT} radius="var(--radius-md)" />
          ))}
        </div>
      </Panel>
    )
  }
  if (error || !files) {
    return (
      <InlineAlert
        tone="danger"
        title={DASHBOARD_COPY.loadFailed}
        action={<Button onClick={onRetry}>{DASHBOARD_COPY.retry}</Button>}
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (files.length === 0) {
    return (
      <Card>
        <EmptyState icon={<Sparkles />} title={DASHBOARD_COPY.emptyTitle} description={DASHBOARD_COPY.emptyText} />
        <Dropzone
          title={DASHBOARD_COPY.emptyDrop}
          accept="application/pdf,.pdf"
          onFiles={([file]) => {
            if (file) showTranslate({ kind: 'upload', file })
          }}
        />
      </Card>
    )
  }
  return (
    <>
      <RecentDocuments files={files.slice(0, RECENT_COUNT)} />
      <Panel
        title={DASHBOARD_COPY.allDocuments}
        actions={
          <Link to="/documents" className={styles.panelLink}>
            {DASHBOARD_COPY.viewAll}
          </Link>
        }
      >
        <DocumentTable
          files={files.slice(0, TABLE_COUNT)}
          caption={DASHBOARD_COPY.allDocuments}
          variant="compact"
        />
      </Panel>
    </>
  )
}

export default DashboardLibrary
