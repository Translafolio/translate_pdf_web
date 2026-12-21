import type { ReactNode } from 'react'
import styles from './Feedback.module.css'

export type EmptyStateProps = {
  icon: ReactNode
  title: string
  description?: string
  /** The next step, usually one button. */
  action?: ReactNode
}

const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className={styles.empty}>
    <span className={styles.emptyIcon} aria-hidden="true">
      {icon}
    </span>
    <h3 className={styles.emptyTitle}>{title}</h3>
    {description ? <p className={styles.emptyDescription}>{description}</p> : null}
    {action ? <div className={styles.emptyAction}>{action}</div> : null}
  </div>
)

export default EmptyState
