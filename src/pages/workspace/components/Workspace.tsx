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
import PartialRunBar from './PartialRunBar'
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
  const { original, translated, translatedPage, aspect, preview, download, openError } = useWorkspaceDocuments(file, run, state.view, attempt)

  const scrollToPage = (page: number) => {
    // The canvas is mounted with the workspace.
    const canvas = scrollRef.current as HTMLDivElement
    canvas.querySelector(`[data-page="${page}"]`)?.scrollIntoView({ block: 'start' })
  }
  // A page that was hidden isn't there yet: the canvas scrolls to it once it is.
  const goTo = (page: number) => scrollToPage(state.goTo(page))
  const step = (direction: 1 | -1) => {
    const target = state.neighbor(direction)
    if (target !== null) goTo(target)
  }

  useWorkspaceKeys({
    previousPage: () => step(-1),
    nextPage: () => step(1),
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
        onStep={step}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelChoice(!panelOpen)}
        onDownloadOriginal={(target) => void downloads.original(target)}
        onDownloadTranslation={(target, chosen) => void downloads.translation(target, chosen)}
      />
      <WorkspaceAlerts
        downloadError={downloads.error}
        downloadDetails={downloads.details}
        openError={openError}
        onRetryOpen={() => setAttempt(attempt + 1)}
        rendering={Boolean(run?.rendering) && state.view !== 'original'}
      />
      {state.partial && state.view !== 'original' ? (
        <PartialRunBar
          translated={state.translatedPages}
          pageCount={pageCount}
          showAll={state.showAll}
          onShowAllChange={state.setShowAll}
        />
      ) : null}
      <div className={styles.body} data-panel={panelOpen || undefined}>
        <ThumbnailRail document={original} preview={preview} pageCount={pageCount} page={state.page} translated={state.partial ? state.translatedPages : null} onSelect={goTo} onStep={step} />
        <PageCanvas
          scrollRef={scrollRef}
          view={state.view}
          pages={state.pages}
          original={original}
          translated={translated}
          translatedPage={translatedPage}
          aspect={aspect}
          preview={preview}
          download={download}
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
