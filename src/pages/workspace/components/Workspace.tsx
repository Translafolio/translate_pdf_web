import { useRef, useState } from 'react'
import { useDocumentDownloads } from '../../../shared/hooks/useFileActions'
import { useMediaQuery } from '../../../shared/hooks/useMediaQuery'
import { useLiveFileRuns } from '../../../shared/hooks/useRuns'
import type { PdfFile } from '../../../shared/models/api'
import { useWorkspaceDocuments } from '../hooks/useWorkspaceDocuments'
import { useWorkspaceKeys } from '../hooks/useWorkspaceKeys'
import { useWorkspaceState } from '../hooks/useWorkspaceState'
import styles from '../WorkspacePage.module.css'
import PageCanvas from './PageCanvas'
import RunPanel from './RunPanel'
import StatusBar from './StatusBar'
import ThumbnailRail from './ThumbnailRail'
import WorkspaceAlerts from './WorkspaceAlerts'
import WorkspaceToolbar from './WorkspaceToolbar'

const WIDE_QUERY = '(min-width: 1180px)'

/** The viewer for a loaded file: toolbar, thumbnails, canvas, run panel and status bar. */
const Workspace = ({ file }: { file: PdfFile }) => {
  const runsQuery = useLiveFileRuns(file.id)
  const pageCount = file.page_count
  const runs = runsQuery.runs ?? (file.latest_run ? [file.latest_run] : [])
  const state = useWorkspaceState(runsQuery.runs, pageCount)
  const downloads = useDocumentDownloads()

  const scrollRef = useRef<HTMLDivElement>(null)
  const wide = useMediaQuery(WIDE_QUERY)
  const [panelChoice, setPanelChoice] = useState<boolean | null>(null)
  const panelOpen = panelChoice ?? wide
  const [attempt, setAttempt] = useState(0)

  const run = state.translatedRun
  const { original, translated, translatedPage, aspect, openError } = useWorkspaceDocuments(file, run, state.view, attempt)

  const scrollToPage = (page: number) => {
    scrollRef.current?.querySelector(`[data-page="${page}"]`)?.scrollIntoView({ block: 'start' })
  }
  const goTo = (page: number) => {
    const target = Math.min(Math.max(page, 1), pageCount)
    state.setPage(target)
    scrollToPage(target)
  }


  useWorkspaceKeys({
    previousPage: () => goTo(state.page - 1),
    nextPage: () => goTo(state.page + 1),
    zoomIn: state.zoomIn,
    zoomOut: state.zoomOut,
  })

  return (
    <div className={styles.workspace}>
      <h1 className={styles.visuallyHidden}>{file.name}</h1>
      <WorkspaceToolbar
        file={file}
        state={state}
        onGoTo={goTo}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelChoice(!panelOpen)}
        onDownloadOriginal={(target) => void downloads.original(target)}
        onDownloadTranslation={(target, chosen) => void downloads.translation(target, chosen)}
      />
      <WorkspaceAlerts
        downloadError={downloads.error}
        openError={openError}
        onRetryOpen={() => setAttempt(attempt + 1)}
        rendering={Boolean(run?.rendering) && state.view !== 'original'}
      />
      <div className={styles.body} data-panel={panelOpen || undefined}>
        <ThumbnailRail document={original} pageCount={pageCount} page={state.page} onSelect={goTo} />
        <PageCanvas
          scrollRef={scrollRef}
          view={state.view}
          pageCount={pageCount}
          original={original}
          translated={translated}
          translatedPage={translatedPage}
          aspect={aspect}
          zoom={state.zoom}
          page={state.page}
          onPageInView={state.setPage}
          onRestore={scrollToPage}
        />
        {panelOpen ? (
          <RunPanel
            file={file}
            runs={runs}
            shownRunId={run?.id ?? null}
            onShow={state.showRun}
            onChanged={() => void runsQuery.refetch()}
          />
        ) : null}
      </div>
      <StatusBar page={state.page} pageCount={pageCount} zoom={state.zoom} latest={runs[0] ?? null} />
    </div>
  )
}

export default Workspace
