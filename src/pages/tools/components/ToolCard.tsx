import type { ReactNode } from 'react'
import styles from '../ToolsPage.module.css'

export type ToolCardProps = {
  icon: ReactNode
  title: string
  text: string
  /** The card's one action: a link or a button that names the tool. */
  action: ReactNode
}

/** One tool. The whole card is its link. */
const ToolCard = ({ icon, title, text, action }: ToolCardProps) => (
  <li className={styles.tool}>
    <span className={styles.toolIcon} aria-hidden="true">
      {icon}
    </span>
    <span className={styles.toolTitle}>{title}</span>
    <span className={styles.toolText}>{text}</span>
    {action}
  </li>
)

export default ToolCard
