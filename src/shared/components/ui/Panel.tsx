import { useId, type ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './Surface.module.css'

export type PanelProps = {
  title: string
  /** Shown after the title, such as a count chip. */
  titleAddon?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/** A titled light-gray region of the canvas, such as "Recent documents". */
const Panel = ({ title, titleAddon, actions, children, className }: PanelProps) => {
  const titleId = useId()
  return (
    <section className={cx(styles.panel, className)} aria-labelledby={titleId}>
      <header className={styles.panelHeader}>
        <h2 id={titleId} className={styles.panelTitle}>
          {title}
          {titleAddon}
        </h2>
        {actions ? <div className={styles.panelActions}>{actions}</div> : null}
      </header>
      {children}
    </section>
  )
}

export default Panel
