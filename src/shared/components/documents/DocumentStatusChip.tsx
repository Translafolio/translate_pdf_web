import type { Run } from '../../models/api'
import { documentStatus } from '../../utils/runs/documentStatus'
import Chip from '../ui/Chip'
import styles from './documents.module.css'

export type DocumentStatusChipProps = {
  /** The file's latest run; null when it was never translated. */
  run: Run | null | undefined
  size?: 'sm' | 'md'
  shape?: 'pill' | 'square'
}

/** A file's status from its latest run, with a mini bar while work runs (PLAN.md §6.1). */
const DocumentStatusChip = ({ run, size = 'sm', shape }: DocumentStatusChipProps) => {
  const status = documentStatus(run)
  return (
    <Chip tone={status.tone} dot={status.progress === null} size={size} shape={shape}>
      {status.label}
      {status.progress === null ? null : (
        // The label already says the percentage; the bar only shows it.
        <span className={styles.chipProgress} aria-hidden="true">
          <span className={styles.chipProgressFill} style={{ width: `${status.progress * 100}%` }} />
        </span>
      )}
    </Chip>
  )
}

export default DocumentStatusChip
