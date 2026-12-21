import { useNavigate, useSearch } from '@tanstack/react-router'
import { ZOOM_LEVELS, type WorkspaceSearch, type WorkspaceView } from '../../../app/searchParams'
import type { Run } from '../../../shared/models/api'
import { hasResult } from '../../../shared/utils/runs/documentStatus'
import { latestTranslatedRun } from '../../../shared/utils/runs/resultPages'

const DEFAULT_ZOOM = 100

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * The workspace's view, page and zoom, kept in the URL so a view can be shared
 * and survives a reload (PLAN.md §4.1, §5.4).
 */
export const useWorkspaceState = (runs: Run[] | undefined, pageCount: number) => {
  const search = useSearch({ from: '/app/documents/$fileId/view' })
  const navigate = useNavigate({ from: '/documents/$fileId/view' })

  const chosen = runs?.find((run) => run.id === search.run && hasResult(run))
  const translatedRun = chosen ?? latestTranslatedRun(runs)
  const requested = search.view ?? (translatedRun ? 'translated' : 'original')
  const view: WorkspaceView = translatedRun ? requested : 'original'
  const zoom = search.zoom ?? DEFAULT_ZOOM
  const page = clamp(search.page ?? 1, 1, Math.max(pageCount, 1))

  const update = (next: Partial<WorkspaceSearch>) =>
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })

  const zoomIndex = ZOOM_LEVELS.indexOf(zoom as (typeof ZOOM_LEVELS)[number])
  const stepZoom = (step: 1 | -1) => {
    const next = ZOOM_LEVELS[clamp(zoomIndex + step, 0, ZOOM_LEVELS.length - 1)]
    if (next !== undefined && next !== zoom) update({ zoom: next })
  }

  return {
    view,
    zoom,
    page,
    translatedRun,
    canZoomIn: zoomIndex < ZOOM_LEVELS.length - 1,
    canZoomOut: zoomIndex > 0,
    setView: (next: WorkspaceView) => update({ view: next }),
    setZoom: (next: number) => update({ zoom: next }),
    zoomIn: () => stepZoom(1),
    zoomOut: () => stepZoom(-1),
    /** Records the page in view, as the user scrolls. */
    setPage: (next: number) => {
      if (next !== page) update({ page: next })
    },
    showRun: (run: Run) => update({ run: run.id, view: view === 'original' ? 'translated' : view }),
  }
}

export type WorkspaceState = ReturnType<typeof useWorkspaceState>
