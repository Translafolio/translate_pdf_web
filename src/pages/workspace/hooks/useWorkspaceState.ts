import { useNavigate, useSearch } from '@tanstack/react-router'
import { ZOOM_LEVELS, type WorkspaceSearch, type WorkspaceView } from '../../../app/searchParams'
import type { Run } from '../../../shared/models/api'
import { hasResult } from '../../../shared/utils/runs/documentStatus'
import { latestTranslatedRun, resultPages } from '../../../shared/utils/runs/resultPages'

const DEFAULT_ZOOM = 100

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** The page itself when it shows, else the next one that does, else the last. */
const nearestPage = (pages: number[], page: number) =>
  pages.find((candidate) => candidate >= page) ?? pages.at(-1) ?? 1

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

  const translatedPages = translatedRun ? resultPages(translatedRun, pageCount) : []
  /** The shown run translated only some pages. */
  const partial = translatedRun !== null && translatedPages.length < pageCount
  const showAll = search.all === true
  const everyPage = Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages = partial && view !== 'original' && !showAll ? translatedPages : everyPage
  const page = nearestPage(pages, search.page ?? 1)

  const update = (next: Partial<WorkspaceSearch>) =>
    void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })

  const zoomIndex = ZOOM_LEVELS.indexOf(zoom as (typeof ZOOM_LEVELS)[number])
  const stepZoom = (step: 1 | -1) => {
    const next = ZOOM_LEVELS[clamp(zoomIndex + step, 0, ZOOM_LEVELS.length - 1)]
    if (next !== undefined && next !== zoom) update({ zoom: next })
  }

  /** Goes to a page. One that is hidden brings the untranslated pages back. */
  const goTo = (target: number) => {
    const next = clamp(target, 1, Math.max(pageCount, 1))
    update(pages.includes(next) ? { page: next } : { page: next, all: true })
    return next
  }

  return {
    view,
    zoom,
    page,
    translatedRun,
    /** The pages on the canvas, by their number in the original. */
    pages,
    translatedPages,
    partial,
    showAll,
    canZoomIn: zoomIndex < ZOOM_LEVELS.length - 1,
    canZoomOut: zoomIndex > 0,
    setView: (next: WorkspaceView) => update({ view: next }),
    setZoom: (next: number) => update({ zoom: next }),
    zoomIn: () => stepZoom(1),
    zoomOut: () => stepZoom(-1),
    setShowAll: (next: boolean) => update({ all: next || undefined }),
    goTo,
    /** The page shown before or after the current one, or null at the end. */
    neighbor: (step: 1 | -1) => pages[pages.indexOf(page) + step] ?? null,
    /** Records the page in view, as the user scrolls. */
    setPage: (next: number) => {
      if (next !== page) update({ page: next })
    },
    showRun: (run: Run) => update({ run: run.id, all: undefined, view: view === 'original' ? 'translated' : view }),
  }
}

export type WorkspaceState = ReturnType<typeof useWorkspaceState>
