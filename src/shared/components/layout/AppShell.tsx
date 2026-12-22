import { Outlet, useLocation } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useImportLocalFolders } from '../../hooks/useImportLocalFolders'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { shellPreferences } from '../../utils/storage/shellPreferences'
import JobsHost from '../jobs/JobsHost'
import Drawer from '../ui/Drawer'
import styles from './AppShell.module.css'
import BottomTabs from './BottomTabs'
import ContextPanelContent from './ContextPanelContent'
import { SECTION_TITLES, sectionForPath } from './navigation'
import Rail from './Rail'
import TopBar from './TopBar'

const WIDE_QUERY = '(min-width: 1280px)'
const NARROW_QUERY = '(max-width: 767px)'
const MAIN_ID = 'main-content'

/**
 * The signed-in layout (PLAN.md §4.2–4.3): rail, context panel, top bar.
 * Wide screens show the panel inline; narrower ones open it as a drawer, and
 * below 768px the rail becomes a bottom tab bar.
 */
const AppShell = () => {
  useImportLocalFolders()
  const panelId = useId()
  const isWide = useMediaQuery(WIDE_QUERY)
  const isNarrow = useMediaQuery(NARROW_QUERY)
  const section = useLocation({ select: (location) => sectionForPath(location.pathname) })
  const [isPanelOpen, setIsPanelOpen] = useState(shellPreferences.isContextPanelOpen)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const sectionTitle = SECTION_TITLES[section]

  const togglePanel = () => {
    if (!isWide) {
      setIsDrawerOpen(true)
      return
    }
    const next = !isPanelOpen
    shellPreferences.setContextPanelOpen(next)
    setIsPanelOpen(next)
  }

  return (
    <div className={styles.page}>
      <a href={`#${MAIN_ID}`} className={styles.skipLink}>
        {SHELL_LABELS.skipToContent}
      </a>
      <div className={styles.shell}>
        {isNarrow ? null : (
          <Rail panelExpanded={isWide ? isPanelOpen : null} panelId={panelId} onTogglePanel={togglePanel} />
        )}
        {isWide && isPanelOpen ? (
          <aside id={panelId} className={styles.panel} aria-label={SHELL_LABELS.sectionNav}>
            <h2 className={styles.panelTitle}>{sectionTitle}</h2>
            <ContextPanelContent section={section} />
          </aside>
        ) : null}
        <div className={styles.main}>
          <TopBar onOpenMenu={isNarrow ? () => setIsDrawerOpen(true) : undefined} />
          <main id={MAIN_ID} className={styles.content} tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
      {isWide ? null : (
        <Drawer side="left" title={sectionTitle} open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <ContextPanelContent section={section} onNavigate={() => setIsDrawerOpen(false)} />
        </Drawer>
      )}
      {isNarrow ? <BottomTabs /> : null}
      <JobsHost />
    </div>
  )
}

export default AppShell
