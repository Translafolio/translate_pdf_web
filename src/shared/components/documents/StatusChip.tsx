import type { DocumentStatus } from '../../models/documentStatus'
import Chip from '../ui/Chip'
import styles from './documents.module.css'

export type StatusChipProps = {
  status: Pick<DocumentStatus, 'label' | 'tone' | 'progress'>
  size?: 'sm' | 'md'
  shape?: 'pill' | 'square'
}

/** A status with a dot, or with a mini bar while work runs. */
const StatusChip = ({ status, size = 'sm', shape }: StatusChipProps) => (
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

export default StatusChip
