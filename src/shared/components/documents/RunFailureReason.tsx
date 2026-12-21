import { Link } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import type { Run } from '../../models/api'
import { runFailureHelp } from '../../utils/runs/runFailure'
import styles from './documents.module.css'

export type RunFailureReasonProps = {
  run: Pick<Run, 'status' | 'error' | 'error_cause'>
  /** Only the reason, for tight rows; the settings link is left out. */
  compact?: boolean
}

/** Why a failed run failed, with a way to the fix when it is in the model settings. */
const RunFailureReason = ({ run, compact = false }: RunFailureReasonProps) => {
  if (run.status !== 'failed') return null
  const help = runFailureHelp(run)
  return (
    <span className={styles.failureReason}>
      {help.message}
      {help.needsSettings && !compact ? (
        <Link to="/settings/models" className={styles.failureLink}>
          <Settings aria-hidden="true" size={14} />
          {DOCUMENT_LABELS.openModelSettings}
        </Link>
      ) : null}
    </span>
  )
}

export default RunFailureReason
