import type { Folder, PdfFile, Run } from '../../../shared/models/api'
import { formatDateTime, formatRelativeTime } from '../../../shared/utils/format'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.styles'
import DocumentProperties from './DocumentProperties'
import FolderProperty from './FolderProperty'
import PreviewCard from './PreviewCard'
import RunsList from './RunsList'

export type OverviewContentProps = {
  file: PdfFile
  folder: Folder | null
  runs: Run[] | undefined
  latest: Run | null
  runsPending: boolean
  runsError: Error | null
  onReloadRuns: () => void
  now: number
}

/** Properties and preview, the runs, and when the document last changed. */
const OverviewContent = ({
  file,
  folder,
  runs,
  latest,
  runsPending,
  runsError,
  onReloadRuns,
  now,
}: OverviewContentProps) => {
  const lastUpdated = latest?.finished_at ?? latest?.created_at ?? file.created_at
  return (
    <>
      <div className={styles.summary}>
        <DocumentProperties
          file={file}
          latest={latest}
          now={now}
          folder={<FolderProperty file={file} folder={folder} />}
        />
        <PreviewCard file={file} />
      </div>
      <section className={styles.section} aria-labelledby="runs-heading">
        <header className={styles.sectionHeader}>
          <h2 id="runs-heading">{OVERVIEW_COPY.runs}</h2>
        </header>
        <RunsList
          file={file}
          runs={runs}
          isPending={runsPending}
          error={runsError}
          onRetry={onReloadRuns}
          onCanceled={onReloadRuns}
        />
      </section>
      <footer className={styles.footer}>
        <time dateTime={lastUpdated} title={formatDateTime(lastUpdated)}>
          {OVERVIEW_COPY.lastUpdated(formatRelativeTime(lastUpdated, now))}
        </time>
      </footer>
    </>
  )
}

export default OverviewContent
