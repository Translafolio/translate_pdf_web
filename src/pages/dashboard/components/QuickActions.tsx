import { Link } from '@tanstack/react-router'
import { Image, Languages, ScanText, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import Chip from '../../../shared/components/ui/Chip'
import Panel from '../../../shared/components/ui/Panel'
import { DASHBOARD_COPY, QUICK_ACTIONS } from '../constants/dashboardCopy'
import styles from '../DashboardPage.module.css'

type Tint = 'ai' | 'mint' | 'sand' | 'lavender'

type ActionBodyProps = { icon: ReactNode; tint: Tint; title: string; description: string; preview?: boolean }

const ActionBody = ({ icon, tint, title, description, preview = false }: ActionBodyProps) => (
  <>
    <span className={styles.quickIcon} data-tint={tint} aria-hidden="true">
      {icon}
    </span>
    <span className={styles.quickTitle}>
      {title}
      {preview ? (
        <Chip tone="info" size="sm">
          {DASHBOARD_COPY.preview}
        </Chip>
      ) : null}
    </span>
    <span className={styles.quickText}>{description}</span>
  </>
)

/** Translate is real; the other tools are previews (PLAN.md §5.1, §5.7). */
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
            <ActionBody icon={<Image />} tint="sand" preview {...QUICK_ACTIONS.imagesToPdf} />
          </Link>
        </li>
        <li>
          <Link to="/tools/ocr" className={styles.quickAction}>
            <ActionBody icon={<ScanText />} tint="mint" preview {...QUICK_ACTIONS.ocr} />
          </Link>
        </li>
        <li>
          <Link to="/tools/pdf" className={styles.quickAction}>
            <ActionBody icon={<Wrench />} tint="lavender" preview {...QUICK_ACTIONS.pdfTools} />
          </Link>
        </li>
      </ul>
    </Panel>
  )
}

export default QuickActions
