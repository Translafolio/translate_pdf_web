import { Link } from '@tanstack/react-router'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import RunFailureReason from '../../../shared/components/documents/RunFailureReason'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import { RUN_LABELS } from '../../../shared/constants/runLabels'
import { useFileNames } from '../../../shared/hooks/useFiles'
import type { Run } from '../../../shared/models/api'
import { formatDateTime, formatDuration, formatRelativeTime } from '../../../shared/utils/format'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import { runPages } from '../utils/activityStats'
import styles from '../ActivityPage.module.css'
import TrackingCell from './TrackingCell'

export type TasksTableProps = { runs: Run[]; now: number; onCanceled: () => void }

const duration = (run: Run, now: number) => {
  if (!run.started_at) return ACTIVITY_COPY.notStarted
  const end = run.finished_at ? Date.parse(run.finished_at) : now
  return formatDuration(end - Date.parse(run.started_at))
}

const pagesText = (run: Run) => {
  const { done, total } = runPages(run)
  return total === null ? String(done) : `${done}/${total}`
}

/** File, status, started, duration, pages and tracking for each run (PLAN.md §5.5). */
const TasksTable = ({ runs, now, onCanceled }: TasksTableProps) => {
  const names = useFileNames(runs.map((run) => run.file_id))
  const nameOf = (run: Run) => names.get(run.file_id) ?? ACTIVITY_COPY.unknownFile

  const columns: TableColumn<Run>[] = [
    {
      id: 'file',
      header: ACTIVITY_COPY.file,
      primary: true,
      cell: (run) =>
        names.has(run.file_id) ? (
          <Link to="/documents/$fileId" params={{ fileId: run.file_id }} className={styles.fileLink}>
            {nameOf(run)}
          </Link>
        ) : (
          <span className={styles.muted}>{nameOf(run)}</span>
        ),
    },
    {
      id: 'status',
      header: ACTIVITY_COPY.status,
      cell: (run) => (
        <span className={styles.statusCell}>
          <DocumentStatusChip run={run} />
          <RunFailureReason run={run} compact />
          {names.has(run.file_id) ? (
            <Link
              to="/documents/$fileId/runs/$runId"
              params={{ fileId: run.file_id, runId: run.id }}
              className={styles.detailsLink}
              aria-label={ACTIVITY_COPY.detailsOf(nameOf(run))}
            >
              {RUN_LABELS.details}
            </Link>
          ) : null}
        </span>
      ),
    },
    {
      id: 'started',
      header: ACTIVITY_COPY.started,
      cell: (run) => (
        <time dateTime={run.created_at} title={formatDateTime(run.created_at)}>
          {formatRelativeTime(run.created_at, now)}
        </time>
      ),
    },
    { id: 'duration', header: ACTIVITY_COPY.duration, cell: (run) => duration(run, now) },
    { id: 'pages', header: ACTIVITY_COPY.pages, align: 'end', cell: pagesText },
    {
      id: 'tracking',
      header: ACTIVITY_COPY.tracking,
      align: 'end',
      cell: (run) => <TrackingCell run={run} fileName={nameOf(run)} deleted={!names.has(run.file_id)} onCanceled={onCanceled} />,
    },
  ]

  return <Table caption={ACTIVITY_COPY.tasksCaption} columns={columns} rows={runs} getRowKey={(run) => run.id} />
}

export default TasksTable
