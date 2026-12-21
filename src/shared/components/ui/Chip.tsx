import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import type { Tint } from '../../utils/tint'
import styles from './Chip.module.css'

export type StatusTone = 'info' | 'success' | 'warning' | 'neutral' | 'danger'

export type ChipProps = {
  children: ReactNode
  /** A status tone, or a pastel tint for tags. */
  tone?: StatusTone | Tint
  /** Leading status dot. */
  dot?: boolean
  icon?: ReactNode
  size?: 'sm' | 'md'
  /** Rounded rectangle instead of a pill, for tags laid over thumbnails. */
  shape?: 'pill' | 'square'
  className?: string
}

const Chip = ({
  children,
  tone = 'neutral',
  dot = false,
  icon,
  size = 'md',
  shape = 'pill',
  className,
}: ChipProps) => (
  <span
    className={cx(
      styles.chip,
      styles[tone],
      size === 'sm' && styles.sm,
      shape === 'square' && styles.square,
      className,
    )}
  >
    {dot ? <span className={styles.dot} aria-hidden="true" /> : null}
    {icon ? (
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
    ) : null}
    {children}
  </span>
)

export default Chip
