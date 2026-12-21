import { Children, type ReactNode } from 'react'
import styles from './Toast.module.css'

export type ToastRegionProps = {
  /** Accessible name of the region, such as "Notifications". */
  label: string
  /** Toast elements, newest last. */
  children: ReactNode
  /**
   * What screen readers hear. Update it on meaningful changes only (a step
   * started, a run finished), not on every progress tick.
   */
  announcement?: string
}

const ToastRegion = ({ label, children, announcement }: ToastRegionProps) => (
  <section className={styles.region} aria-label={label}>
    <ol className={styles.list}>
      {Children.map(children, (child) => (
        <li>{child}</li>
      ))}
    </ol>
    <p className="visually-hidden" role="status">
      {announcement}
    </p>
  </section>
)

export default ToastRegion
