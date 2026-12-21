import { Minus, Plus } from 'lucide-react'
import { ZOOM_LEVELS } from '../../../app/searchParams'
import IconButton from '../../../shared/components/ui/IconButton'
import Select from '../../../shared/components/ui/Select'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import type { WorkspaceState } from '../hooks/useWorkspaceState'
import styles from '../WorkspacePage.module.css'

const ZOOM_OPTIONS = ZOOM_LEVELS.map((level) => ({ value: String(level), label: WORKSPACE_COPY.zoom(level) }))

/** `[– 150% +]` (PLAN.md §5.4). */
const ZoomControl = ({ state }: { state: WorkspaceState }) => (
  <div className={styles.toolGroup}>
    <IconButton
      size="sm"
      variant="ghost"
      label={WORKSPACE_COPY.zoomOut}
      icon={<Minus />}
      disabled={!state.canZoomOut}
      onClick={state.zoomOut}
    />
    <Select
      label={WORKSPACE_COPY.zoomLevel}
      hideLabel
      options={ZOOM_OPTIONS}
      value={String(state.zoom)}
      onValueChange={(value) => state.setZoom(Number(value))}
      className={styles.zoomSelect}
    />
    <IconButton
      size="sm"
      variant="ghost"
      label={WORKSPACE_COPY.zoomIn}
      icon={<Plus />}
      disabled={!state.canZoomIn}
      onClick={state.zoomIn}
    />
  </div>
)

export default ZoomControl
