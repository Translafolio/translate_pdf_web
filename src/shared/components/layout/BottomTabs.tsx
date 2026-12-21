import { Clock3, FileText, House, Settings, Sparkles } from 'lucide-react'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import styles from './AppShell.module.css'
import { TabLink } from './links'

/** Replaces the rail below 768px: Home, Documents, ✦, Activity, Settings (PLAN.md §4.3). */
const BottomTabs = () => {
  const showTranslate = useTranslateDialog((state) => state.show)
  return (
    <nav className={styles.tabs} aria-label={SHELL_LABELS.primaryNav}>
      <ul className={styles.tabList}>
        <li>
          <TabLink to="/" activeOptions={{ exact: true }} icon={<House />}>
            {SHELL_LABELS.home}
          </TabLink>
        </li>
        <li>
          <TabLink to="/documents" icon={<FileText />}>
            {SHELL_LABELS.documents}
          </TabLink>
        </li>
        <li>
          <button type="button" className={styles.tabAction} aria-haspopup="dialog" onClick={() => showTranslate()}>
            <span className={styles.tabActionIcon} aria-hidden="true">
              <Sparkles />
            </span>
            {SHELL_LABELS.translate}
          </button>
        </li>
        <li>
          <TabLink to="/activity" icon={<Clock3 />}>
            {SHELL_LABELS.activity}
          </TabLink>
        </li>
        <li>
          <TabLink to="/settings" icon={<Settings />}>
            {SHELL_LABELS.settings}
          </TabLink>
        </li>
      </ul>
    </nav>
  )
}

export default BottomTabs
