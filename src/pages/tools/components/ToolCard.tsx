import type { ReactNode } from 'react'
import Chip from '../../../shared/components/ui/Chip'
import { TOOLS_COPY } from '../constants/toolsCopy'
import styles from '../ToolsPage.module.css'

export type ToolCardProps = {
  icon: ReactNode
  title: string
  text: string
  preview: boolean
  /** The card's one action: a link or a button that names the tool. */
  action: ReactNode
}

/** One tool, with a Preview chip when it is mocked (PLAN.md §5.7). */
const ToolCard = ({ icon, title, text, preview, action }: ToolCardProps) => (
  <li className={styles.tool}>
    <span className={styles.toolIcon} aria-hidden="true">
      {icon}
    </span>
    <span className={styles.toolTitle}>
      {title}
      {preview ? (
        <Chip tone="info" size="sm">
          {TOOLS_COPY.preview}
        </Chip>
      ) : null}
    </span>
    <span className={styles.toolText}>{text}</span>
    {action}
  </li>
)

export default ToolCard
