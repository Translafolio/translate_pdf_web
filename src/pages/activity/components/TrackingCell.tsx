import { Square } from 'lucide-react'
import { useState } from 'react'
import RetryRunButton from '../../../shared/components/documents/RetryRunButton'
import ProgressRing from '../../../shared/components/ui/ProgressRing'
import Tooltip from '../../../shared/components/ui/Tooltip'
import type { Run } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { renderingProgress, runProgress } from '../../../shared/utils/runs/documentStatus'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import styles from '../ActivityPage.module.css'

export type TrackingCellProps = {
  run: Run
  fileName: string
  /** The document was deleted, so the run can't start again. */
  deleted: boolean
  onCanceled: () => void
}

/** A progress ring and a round stop button while a run is active (image 10), or Retry once it failed. */
const TrackingCell = ({ run, fileName, deleted, onCanceled }: TrackingCellProps) => {
  const [failed, setFailed] = useState(false)
  if (!deleted && (run.status === 'failed' || run.status === 'canceled')) {
    return <RetryRunButton file={{ id: run.file_id, name: fileName }} run={run} />
  }
  if (isRunSettled(run)) return <span className={styles.muted}>—</span>
  const share = run.rendering ? renderingProgress(run) : runProgress(run)
  const percent = Math.round(share * 100)

  const cancel = () => {
    setFailed(false)
    unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: run.id } } }))
      .then(onCanceled)
      .catch(() => setFailed(true))
  }

  return (
    <span className={styles.tracking}>
      <ProgressRing value={share} label={ACTIVITY_COPY.progress(percent)} size={32}>
        <span className={styles.ringText}>{percent}</span>
      </ProgressRing>
      {run.rendering ? null : (
        <Tooltip content={failed ? ACTIVITY_COPY.cancelFailed : ACTIVITY_COPY.cancel(fileName)}>
          <button type="button" className={styles.stop} aria-label={ACTIVITY_COPY.cancel(fileName)} onClick={cancel}>
            <Square aria-hidden="true" size={12} fill="currentColor" />
          </button>
        </Tooltip>
      )}
      {failed ? (
        <span className={styles.visuallyHidden} role="status">
          {ACTIVITY_COPY.cancelFailed}
        </span>
      ) : null}
    </span>
  )
}

export default TrackingCell
