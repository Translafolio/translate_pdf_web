import { Link } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { RUN_LABELS } from '../../constants/runLabels'
import type { Run } from '../../models/api'
import { taskDetails } from '../../utils/errorDetails'
import AdvancedDetails from '../ui/AdvancedDetails'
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
    <div className={styles.failureReason}>
      {help.message}
      {help.needsSettings && !compact ? (
        <Link to="/models" className={styles.failureLink}>
          <Settings aria-hidden="true" size={14} />
          {DOCUMENT_LABELS.openModelSettings}
        </Link>
      ) : null}
      <AdvancedDetails details={taskDetails(run)} failedAction={RUN_LABELS.translate} message={help.message} />
    </div>
  )
}

export default RunFailureReason
