import { Link } from '@tanstack/react-router'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import PdfThumbnail from '../../../shared/components/documents/PdfThumbnail'
import Panel from '../../../shared/components/ui/Panel'
import { useNow } from '../../../shared/hooks/useNow'
import { useLiveRun } from '../../../shared/hooks/useRuns'
import type { PdfFile } from '../../../shared/models/api'
import { formatDateTime, formatRelativeTime } from '../../../shared/utils/format'
import { DASHBOARD_COPY } from '../constants/dashboardCopy'
import styles from '../DashboardPage.module.css'

type RecentCardProps = { file: PdfFile; now: number }

const RecentCard = ({ file, now }: RecentCardProps) => {
  const run = useLiveRun(file)
  return (
    <article className={styles.recentCard}>
      <PdfThumbnail file={file} className={styles.recentThumbnail} />
      <span className={styles.recentStatus}>
        <DocumentStatusChip run={run} shape="square" />
      </span>
      <Link to="/documents/$fileId" params={{ fileId: file.id }} className={styles.recentName} title={file.name}>
        {file.name}
      </Link>
      <time className={styles.recentTime} dateTime={file.created_at} title={formatDateTime(file.created_at)}>
        {formatRelativeTime(file.created_at, now)}
      </time>
    </article>
  )
}

export type RecentDocumentsProps = { files: PdfFile[] }

/** The newest files as cards with first-page thumbnails (PLAN.md §5.1). */
const RecentDocuments = ({ files }: RecentDocumentsProps) => {
  const now = useNow()
  return (
    <Panel
      title={DASHBOARD_COPY.recent}
      actions={
        <Link to="/documents" className={styles.panelLink}>
          {DASHBOARD_COPY.viewAll}
        </Link>
      }
    >
      <ul className={styles.recentRow}>
        {files.map((file) => (
          <li key={file.id}>
            <RecentCard file={file} now={now} />
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default RecentDocuments
