import { Link } from '@tanstack/react-router'
import { Image, Languages, ScanText, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import Panel from '../../../shared/components/ui/Panel'
import { DASHBOARD_COPY, QUICK_ACTIONS } from '../constants/dashboardCopy'
import styles from '../DashboardPage.module.css'

type Tint = 'ai' | 'mint' | 'sand' | 'lavender'

type ActionBodyProps = { icon: ReactNode; tint: Tint; title: string; description: string }

const ActionBody = ({ icon, tint, title, description }: ActionBodyProps) => (
  <>
    <span className={styles.quickIcon} data-tint={tint} aria-hidden="true">
      {icon}
    </span>
    <span className={styles.quickTitle}>{title}</span>
    <span className={styles.quickText}>{description}</span>
  </>
)

/** The way into every tool (PLAN.md §5.1, §5.7). */
const QuickActions = () => {
  return (
    <Panel title={DASHBOARD_COPY.quickActions}>
      <ul className={styles.quickGrid}>
        <li>
          <Link to="/translate" className={styles.quickAction}>
            <ActionBody icon={<Languages />} tint="ai" {...QUICK_ACTIONS.translate} />
          </Link>
        </li>
        <li>
          <Link to="/tools/images-to-pdf" className={styles.quickAction}>
            <ActionBody icon={<Image />} tint="sand" {...QUICK_ACTIONS.imagesToPdf} />
          </Link>
        </li>
        <li>
          <Link to="/tools/ocr" className={styles.quickAction}>
            <ActionBody icon={<ScanText />} tint="mint" {...QUICK_ACTIONS.ocr} />
          </Link>
        </li>
        <li>
          <Link to="/tools/pdf" className={styles.quickAction}>
            <ActionBody icon={<Wrench />} tint="lavender" {...QUICK_ACTIONS.pdfTools} />
          </Link>
        </li>
      </ul>
    </Panel>
  )
}

export default QuickActions
