import type { ReactNode } from 'react'
import styles from './AppShell.module.css'

export type PageHeaderProps = {
  title: string
  description?: string
  /** Page-level actions, primary last. */
  actions?: ReactNode
}

const PageHeader = ({ title, description, actions }: PageHeaderProps) => (
  <header className={styles.pageHeader}>
    <div>
      <h1 className={styles.pageTitle}>{title}</h1>
      {description ? <p className={styles.pageDescription}>{description}</p> : null}
    </div>
    {actions ? <div className={styles.pageActions}>{actions}</div> : null}
  </header>
)

export default PageHeader
