import type { Run } from '../../../shared/models/api'
import { documentStatus } from '../../../shared/utils/runs/documentStatus'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

export type StatusBarProps = { page: number; pageCount: number; zoom: number; latest: Run | null }

/** "Page 2 of 40 · 150% · Translating 30%" (PLAN.md §5.4). */
const StatusBar = ({ page, pageCount, zoom, latest }: StatusBarProps) => {
  const status = documentStatus(latest)
  return (
    <footer className={styles.statusBar}>
      <span>{WORKSPACE_COPY.status(page, pageCount, zoom)}</span>
      {status.progress === null ? null : <span role="status">{status.label}</span>}
    </footer>
  )
}

export default StatusBar
