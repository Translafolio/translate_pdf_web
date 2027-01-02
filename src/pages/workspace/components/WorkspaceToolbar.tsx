import { Link } from '@tanstack/react-router'
import { ArrowLeft, PanelRightClose, PanelRightOpen, Pencil } from 'lucide-react'
import type { WorkspaceView } from '../../../app/searchParams'
import IconButton from '../../../shared/components/ui/IconButton'
import Button from '../../../shared/components/ui/Button'
import SegmentedControl, { type SegmentOption } from '../../../shared/components/ui/SegmentedControl'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import type { PdfFile, Run } from '../../../shared/models/api'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import { PASSAGE_COPY } from '../constants/passageEditorCopy'
import type { WorkspaceState } from '../hooks/useWorkspaceState'
import styles from '../WorkspacePage.styles'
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
  edit?: { active: boolean; disabled: boolean; toggle: () => void }
}

const viewOptions = (translatable: boolean, editing: boolean): SegmentOption<WorkspaceView>[] => [
  { value: 'original', label: WORKSPACE_COPY.views.original, disabled: editing },
  { value: 'translated', label: WORKSPACE_COPY.views.translated, disabled: !translatable },
  { value: 'split', label: WORKSPACE_COPY.views.split, disabled: !translatable || editing },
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
  edit,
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
      options={viewOptions(state.translatedRun !== null, Boolean(edit?.active))}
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
      {edit ? (
        <Button
          size="sm"
          variant={edit.active ? 'secondary' : 'ghost'}
          leadingIcon={<Pencil />}
          aria-pressed={edit.active}
          disabled={edit.disabled}
          onClick={edit.toggle}
        >
          {PASSAGE_COPY.edit}
        </Button>
      ) : null}
      {!edit?.active ? (
        <IconButton
          size="sm"
          variant="ghost"
          label={panelOpen ? WORKSPACE_COPY.hidePanel : WORKSPACE_COPY.showPanel}
          aria-pressed={panelOpen}
          icon={panelOpen ? <PanelRightClose /> : <PanelRightOpen />}
          onClick={onTogglePanel}
        />
      ) : null}
    </div>
  </div>
)

export default WorkspaceToolbar
