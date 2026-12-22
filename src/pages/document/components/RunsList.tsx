import { Download, Eye, History, X } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import RetryRunButton from '../../../shared/components/documents/RetryRunButton'
import RunFailureReason from '../../../shared/components/documents/RunFailureReason'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useDocumentDownloads } from '../../../shared/hooks/useFileActions'
import { useNow } from '../../../shared/hooks/useNow'
import type { PdfFile, Run } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { formatDateTime, formatDuration, formatRelativeTime } from '../../../shared/utils/format'
import { hasResult, languagePair } from '../../../shared/utils/runs/documentStatus'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'

const SKELETON_ROWS = 2
const SKELETON_HEIGHT = 56

export type RunsListProps = {
  file: PdfFile
  runs: Run[] | undefined
  isPending: boolean
  error: Error | null
  onRetry: () => void
  onCanceled: () => void
}

type RunRowProps = { file: PdfFile; run: Run; now: number; onDownload: (run: Run) => void; onCanceled: () => void }

const RunRow = ({ file, run, now, onDownload, onCanceled }: RunRowProps) => {
  const [cancelError, setCancelError] = useState<string | null>(null)
  const pages = run.options.pages?.length ?? file.page_count
  const took = run.started_at && run.finished_at ? Date.parse(run.finished_at) - Date.parse(run.started_at) : null

  const cancel = async () => {
    setCancelError(null)
    try {
      await unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: run.id } } }))
      onCanceled()
    } catch (error) {
      setCancelError(`${OVERVIEW_COPY.cancelFailed} ${errorMessage(error)}`)
    }
  }

  return (
    <li className={styles.runRow}>
      <DocumentStatusChip run={run} />
      <div className={styles.runMeta}>
        <span className={styles.runLanguages}>{languagePair(run)}</span>
        <span className={styles.muted}>
          <time dateTime={run.created_at} title={formatDateTime(run.created_at)}>
            {formatRelativeTime(run.created_at, now)}
          </time>
          {' · '}
          {OVERVIEW_COPY.pagesOf(pages)}
          {took === null ? null : ` · ${OVERVIEW_COPY.duration(formatDuration(took))}`}
        </span>
        <RunFailureReason run={run} />
        {cancelError ? <span className={styles.errorText}>{cancelError}</span> : null}
      </div>
      <div className={styles.runActions}>
        {hasResult(run) ? (
          <>
            <Link
              to="/documents/$fileId/view"
              params={{ fileId: file.id }}
              search={{ view: 'translated', run: run.id }}
              className={buttonClasses({ size: 'sm', variant: 'ghost' })}
            >
              <Eye aria-hidden="true" size={16} />
              {OVERVIEW_COPY.view}
            </Link>
            <Button size="sm" variant="ghost" leadingIcon={<Download />} onClick={() => onDownload(run)}>
              {OVERVIEW_COPY.download}
            </Button>
          </>
        ) : null}
        <RetryRunButton file={file} run={run} />
        {!isRunSettled(run) && !run.rendering ? (
          <Button size="sm" variant="ghost" leadingIcon={<X />} onClick={() => void cancel()}>
            {OVERVIEW_COPY.cancel}
          </Button>
        ) : null}
      </div>
    </li>
  )
}

/** This file's runs, newest first, with their status and actions (PLAN.md §5.3). */
const RunsList = ({ file, runs, isPending, error, onRetry, onCanceled }: RunsListProps) => {
  const now = useNow()
  const downloads = useDocumentDownloads()

  if (isPending) {
    return (
      <div className={styles.blockSkeletons} aria-busy="true">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <Skeleton key={row} height={SKELETON_HEIGHT} radius="var(--radius-md)" />
        ))}
      </div>
    )
  }
  if (error || !runs) {
    return (
      <InlineAlert tone="danger" title={OVERVIEW_COPY.runsFailed} action={<Button size="sm" onClick={onRetry}>{OVERVIEW_COPY.retry}</Button>}>
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (runs.length === 0) {
    return <EmptyState icon={<History />} title={OVERVIEW_COPY.runsEmpty} description={OVERVIEW_COPY.runsEmptyText} />
  }
  return (
    <>
      {downloads.error ? (
        <InlineAlert tone="danger" title={OVERVIEW_COPY.download}>
          {downloads.error}
        </InlineAlert>
      ) : null}
      <ul className={styles.runs}>
        {runs.map((run) => (
          <RunRow
            key={run.id}
            file={file}
            run={run}
            now={now}
            onDownload={(target) => void downloads.translation(file, target)}
            onCanceled={onCanceled}
          />
        ))}
      </ul>
    </>
  )
}

export default RunsList
