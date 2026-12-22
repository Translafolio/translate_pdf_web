import { Link } from '@tanstack/react-router'
import { ArrowLeft, PanelRightClose, PanelRightOpen } from 'lucide-react'
import type { WorkspaceView } from '../../../app/searchParams'
import IconButton from '../../../shared/components/ui/IconButton'
import SegmentedControl, { type SegmentOption } from '../../../shared/components/ui/SegmentedControl'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import type { PdfFile, Run } from '../../../shared/models/api'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import type { WorkspaceState } from '../hooks/useWorkspaceState'
import styles from '../WorkspacePage.module.css'
import DownloadMenu from './DownloadMenu'
import PageNavigator from './PageNavigator'
import TranslatePopover from './TranslatePopover'
import ZoomControl from './ZoomControl'

export type WorkspaceToolbarProps = {
  file: PdfFile
  state: WorkspaceState
  onGoTo: (page: number) => void
  onStep: (direction: 1 | -1) => void
  panelOpen: boolean
  onTogglePanel: () => void
  onDownloadOriginal: (file: PdfFile) => void
  onDownloadTranslation: (file: PdfFile, run: Run) => void
}

const viewOptions = (translatable: boolean): SegmentOption<WorkspaceView>[] => [
  { value: 'original', label: WORKSPACE_COPY.views.original },
  { value: 'translated', label: WORKSPACE_COPY.views.translated, disabled: !translatable },
  { value: 'split', label: WORKSPACE_COPY.views.split, disabled: !translatable },
]

/** The floating pill toolbar (image 7; PLAN.md §5.4). */
const WorkspaceToolbar = ({
  file,
  state,
  onGoTo,
  onStep,
  panelOpen,
  onTogglePanel,
  onDownloadOriginal,
  onDownloadTranslation,
}: WorkspaceToolbarProps) => (
  <div className={styles.toolbar} role="toolbar" aria-label={WORKSPACE_COPY.toolbar}>
    <div className={styles.toolGroup}>
      <Link
        to="/documents/$fileId"
        params={{ fileId: file.id }}
        className={buttonClasses({ variant: 'ghost', size: 'sm' })}
        aria-label={WORKSPACE_COPY.back}
      >
        <ArrowLeft aria-hidden="true" size={16} />
      </Link>
      <span className={styles.fileName} title={file.name}>
        {file.name}
      </span>
    </div>
    <ZoomControl state={state} />
    <PageNavigator
      page={state.page}
      pageCount={file.page_count}
      onGoTo={onGoTo}
      onPrevious={state.neighbor(-1) === null ? null : () => onStep(-1)}
      onNext={state.neighbor(1) === null ? null : () => onStep(1)}
    />
    <SegmentedControl
      label={WORKSPACE_COPY.view}
      options={viewOptions(state.translatedRun !== null)}
      value={state.view}
      onValueChange={state.setView}
    />
    <div className={styles.toolGroup}>
      <TranslatePopover file={file} page={state.page} />
      <DownloadMenu
        file={file}
        run={state.translatedRun}
        onOriginal={onDownloadOriginal}
        onTranslation={onDownloadTranslation}
      />
      <IconButton
        size="sm"
        variant="ghost"
        label={panelOpen ? WORKSPACE_COPY.hidePanel : WORKSPACE_COPY.showPanel}
        aria-pressed={panelOpen}
        icon={panelOpen ? <PanelRightClose /> : <PanelRightOpen />}
        onClick={onTogglePanel}
      />
    </div>
  </div>
)

export default WorkspaceToolbar
