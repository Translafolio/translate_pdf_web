import type { HTMLAttributes } from 'react'
import { cx } from '../../utils/cx'
import styles from './Surface.module.css'

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** Lifts on hover/focus. Put a real link or button inside for the action. */
  interactive?: boolean
  padded?: boolean
}

const Card = ({ interactive = false, padded = true, className, ...rest }: CardProps) => (
  <div
    className={cx(
      styles.card,
      padded && styles.padded,
      interactive && styles.interactive,
      className,
    )}
    {...rest}
  />
)

export default Card
