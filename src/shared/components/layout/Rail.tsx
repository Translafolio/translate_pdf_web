import { Link } from '@tanstack/react-router'
import { Clock3, Cpu, FileText, HardDrive, House, LayoutGrid, PanelLeft, Settings, Sparkles } from 'lucide-react'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import Logo from '../brand/Logo'
import IconButton from '../ui/IconButton'
import Tooltip from '../ui/Tooltip'
import styles from './AppShell.module.css'
import { RailLink } from './links'

export type RailProps = {
  /** Inline panel (wide screens): whether it is shown. Null when the panel opens as a drawer. */
  panelExpanded: boolean | null
  panelId: string
  onTogglePanel: () => void
}

const panelToggleLabel = (expanded: boolean | null) => {
  if (expanded === null) return SHELL_LABELS.openPanel
  return expanded ? SHELL_LABELS.hidePanel : SHELL_LABELS.showPanel
}

/** The narrow icon column on the left (image 2). */
const Rail = ({ panelExpanded, panelId, onTogglePanel }: RailProps) => {
  const toggleLabel = panelToggleLabel(panelExpanded)
  const showTranslate = useTranslateDialog((state) => state.show)
  return (
    <nav className={styles.rail} aria-label={SHELL_LABELS.primaryNav}>
      <Link to="/" className={styles.railLogo}>
        <Logo size={36} />
      </Link>
      <Tooltip content={toggleLabel} side="right">
        <IconButton
          label={toggleLabel}
          icon={<PanelLeft />}
          onClick={onTogglePanel}
          aria-expanded={panelExpanded ?? undefined}
          aria-controls={panelExpanded === null ? undefined : panelId}
          aria-haspopup={panelExpanded === null ? 'dialog' : undefined}
        />
      </Tooltip>
      <ul className={styles.railList}>
        <li>
          <Tooltip content={SHELL_LABELS.home} side="right">
            <RailLink to="/" activeOptions={{ exact: true }} label={SHELL_LABELS.home} icon={<House />} />
          </Tooltip>
        </li>
        <li>
          <Tooltip content={SHELL_LABELS.documents} side="right">
            <RailLink to="/documents" label={SHELL_LABELS.documents} icon={<FileText />} />
          </Tooltip>
        </li>
        <li>
          <Tooltip content={SHELL_LABELS.storage} side="right">
            <RailLink to="/storage" label={SHELL_LABELS.storage} icon={<HardDrive />} />
          </Tooltip>
        </li>
        <li>
          <Tooltip content={SHELL_LABELS.activity} side="right">
            <RailLink to="/activity" label={SHELL_LABELS.activity} icon={<Clock3 />} />
          </Tooltip>
        </li>
        <li>
          <Tooltip content={SHELL_LABELS.models} side="right">
            <RailLink to="/models" label={SHELL_LABELS.models} icon={<Cpu />} />
          </Tooltip>
        </li>
        <li>
          <Tooltip content={SHELL_LABELS.tools} side="right">
            <RailLink to="/tools" label={SHELL_LABELS.tools} icon={<LayoutGrid />} />
          </Tooltip>
        </li>
      </ul>
      <Tooltip content={SHELL_LABELS.translateDocument} side="right">
        <IconButton
          className={styles.railAction}
          label={SHELL_LABELS.translateDocument}
          variant="ai"
          icon={<Sparkles />}
          aria-haspopup="dialog"
          onClick={() => showTranslate()}
        />
      </Tooltip>
      <span className={styles.railSpacer} />
      <Tooltip content={SHELL_LABELS.settings} side="right">
        <RailLink to="/settings" label={SHELL_LABELS.settings} icon={<Settings />} />
      </Tooltip>
    </nav>
  )
}

export default Rail
