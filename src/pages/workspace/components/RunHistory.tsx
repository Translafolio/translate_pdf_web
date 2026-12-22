import { Link } from '@tanstack/react-router'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import Button from '../../../shared/components/ui/Button'
import { RUN_LABELS } from '../../../shared/constants/runLabels'
import type { Run } from '../../../shared/models/api'
import { formatDateTime, formatRelativeTime } from '../../../shared/utils/format'
import { hasResult, languagePair } from '../../../shared/utils/runs/documentStatus'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

export type RunHistoryProps = {
  runs: Run[]
  shownRunId: string | null
  now: number
  onShow: (run: Run) => void
}

/** Earlier runs; any with a translated PDF can be shown on the canvas. */
const RunHistory = ({ runs, shownRunId, now, onShow }: RunHistoryProps) => (
  <ul className={styles.history}>
    {runs.map((run) => (
      <li key={run.id} className={styles.historyRow}>
        <span className={styles.historyChip}>
          <DocumentStatusChip run={run} />
        </span>
        <span className={styles.historyMeta}>
          {languagePair(run)} ·{' '}
          <time dateTime={run.created_at} title={formatDateTime(run.created_at)}>
            {formatRelativeTime(run.created_at, now)}
          </time>
          {' · '}
          <Link
            to="/documents/$fileId/runs/$runId"
            params={{ fileId: run.file_id, runId: run.id }}
            className={styles.detailsLink}
          >
            {RUN_LABELS.details}
          </Link>
        </span>
        <span className={styles.historyAction}>
          {run.id === shownRunId ? <span className={styles.showing}>{WORKSPACE_COPY.showing}</span> : null}
          {run.id !== shownRunId && hasResult(run) ? (
            <Button size="sm" variant="ghost" onClick={() => onShow(run)}>
              {WORKSPACE_COPY.show}
            </Button>
          ) : null}
        </span>
      </li>
    ))}
  </ul>
)

export default RunHistory
