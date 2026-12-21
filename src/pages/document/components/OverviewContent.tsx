import type { PdfFile, Run } from '../../../shared/models/api'
import type { Folder } from '../../../shared/models/folders'
import { formatDateTime, formatRelativeTime } from '../../../shared/utils/format'
import { latestTranslatedRun } from '../../../shared/utils/runs/resultPages'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'
import DocumentProperties from './DocumentProperties'
import FolderProperty from './FolderProperty'
import PreviewCard from './PreviewCard'
import RunsList from './RunsList'
import TextEditor from './TextEditor'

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

/** Properties and preview, the runs, the text editor and when it last changed. */
const OverviewContent = ({ file, folder, runs, latest, runsPending, runsError, onReloadRuns, now }: OverviewContentProps) => {
  const lastUpdated = latest?.finished_at ?? latest?.created_at ?? file.created_at
  return (
    <>
      <div className={styles.summary}>
        <DocumentProperties file={file} latest={latest} now={now} folder={<FolderProperty file={file} folder={folder} />} />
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
      <TextEditor file={file} run={latestTranslatedRun(runs)} waiting={Boolean(latest && !isRunSettled(latest))} />
      <footer className={styles.footer}>
        <time dateTime={lastUpdated} title={formatDateTime(lastUpdated)}>
          {OVERVIEW_COPY.lastUpdated(formatRelativeTime(lastUpdated, now))}
        </time>
      </footer>
    </>
  )
}

export default OverviewContent
