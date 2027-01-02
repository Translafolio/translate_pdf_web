import { useRef, useState } from 'react'
import { useDocumentDownloads } from '../../../shared/hooks/useFileActions'
import { useMediaQuery } from '../../../shared/hooks/useMediaQuery'
import { useLiveFileRuns } from '../../../shared/hooks/useRuns'
import type { PdfFile, Run } from '../../../shared/models/api'
import { usePassageEditor, type PassageEditor } from '../hooks/usePassageEditor'
import { usePassageSize } from '../hooks/usePassageSize'
import { useWorkspaceDocuments } from '../hooks/useWorkspaceDocuments'
import { useWorkspaceKeys } from '../hooks/useWorkspaceKeys'
import { useWorkspaceState, type WorkspaceState } from '../hooks/useWorkspaceState'
import styles from '../WorkspacePage.styles'
import PageCanvas, { type PageCanvasProps } from './PageCanvas'
import PassageToolbar from './PassageToolbar'
import PassageEditorPanel from './PassageEditorPanel'
import PassageOverlay from './PassageOverlay'
import PartialRunBar from './PartialRunBar'
import RunPanel from './RunPanel'
import StatusBar from './StatusBar'
import ThumbnailRail from './ThumbnailRail'
import UpdatePdfBar from './UpdatePdfBar'
import WorkspaceAlerts from './WorkspaceAlerts'
import WorkspaceToolbar, { type WorkspaceToolbarProps } from './WorkspaceToolbar'

const WIDE_QUERY = '(min-width: 1180px)'

const passageOverlays = (
  run: Run | null,
  editing: boolean,
  editor: PassageEditor,
  original: ReturnType<typeof useWorkspaceDocuments>['original'],
): PageCanvasProps['passageOverlay'] => {
  if (!run) return undefined
  return (page) => {
    const activeEditor = editing && editor.page === page ? editor : undefined
    const saved = editor.previews?.[page]
    if (!activeEditor && !saved) return undefined
    return (surface) => (
      <PassageOverlay
        runId={run.id}
        page={page}
        language={run.options.target_language}
        original={original}
        surface={surface}
        saved={saved}
        editor={activeEditor}
      />
    )
  }
}

const useWorkspacePassages = (
  state: WorkspaceState,
  { translated, translatedPage }: ReturnType<typeof useWorkspaceDocuments>,
) => {
  const [editorRunId, setEditorRunId] = useState<string | null>(null)
  const run = state.view === 'original' ? null : state.translatedRun
  const activeRun = state.view === 'translated' && run?.id === editorRunId ? run : null
  const editing = activeRun !== null
  const editor = usePassageEditor(state.translatedRun, state.page, editing && translatedPage.has(state.page))
  const blocked = editor.dirty || editor.saving
  const { size, failed } = usePassageSize(translated, editing ? translatedPage.get(editor.page) : undefined)
  const close = () => {
    editor.cancel()
    setEditorRunId(null)
  }
  const toolbar: WorkspaceToolbarProps['edit'] =
    state.view === 'translated' && run
      ? {
          active: editing,
          disabled: blocked,
          toggle: editing ? close : () => setEditorRunId(run.id),
        }
      : undefined
  return { run, activeRun, editing, editor, blocked, size, failed, close, toolbar }
}

const usePageNavigation = (state: WorkspaceState) => {
  const scrollRef = useRef<HTMLDivElement>(null)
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

  return { scrollRef, goTo, step, scrollToPage }
}

const PartialPages = ({ state, pageCount }: { state: WorkspaceState; pageCount: number }) => {
  if (!state.partial || state.view === 'original') return null
  return (
    <PartialRunBar
      translated={state.translatedPages}
      pageCount={pageCount}
      showAll={state.showAll}
      onShowAllChange={state.setShowAll}
    />
  )
}

/** The viewer for a loaded file: toolbar, thumbnails, canvas, run panel and status bar. */
const Workspace = ({ file }: { file: PdfFile }) => {
  const runsQuery = useLiveFileRuns(file.id)
  const pageCount = file.page_count
  const runs = runsQuery.runs ?? (file.latest_run ? [file.latest_run] : [])
  const state = useWorkspaceState(runsQuery.runs, pageCount)
  const downloads = useDocumentDownloads()

  const wide = useMediaQuery(WIDE_QUERY)
  const [panelChoice, setPanelChoice] = useState<boolean | null>(null)
  const panelOpen = panelChoice ?? wide
  const [attempt, setAttempt] = useState(0)
  const run = state.translatedRun
  const documents = useWorkspaceDocuments(file, run, state.view, attempt)
  const { original, translated, translatedPage, aspect, preview, download, openError } = documents
  const passages = useWorkspacePassages(state, documents)
  const { run: editableRun, editing, editor } = passages

  const { scrollRef, goTo, step, scrollToPage } = usePageNavigation(state)

  return (
    <div className={styles.workspace} data-passage-workspace="">
      <h1 className={styles.visuallyHidden}>{file.name}</h1>
      <WorkspaceToolbar
        file={file}
        state={state}
        onGoTo={goTo}
        onStep={step}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelChoice(!panelOpen)}
        edit={passages.toolbar}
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
      <PartialPages state={state} pageCount={pageCount} />
      {editableRun ? (
        <UpdatePdfBar key={editableRun.id} file={file} run={editableRun} blocked={passages.blocked} />
      ) : null}
      <div className={styles.body} data-panel={panelOpen || editing || undefined} data-editor={editing || undefined}>
        <ThumbnailRail
          document={original}
          preview={preview}
          pageCount={pageCount}
          page={state.page}
          translated={state.partial ? state.translatedPages : null}
          onSelect={goTo}
          onStep={step}
        />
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
          passageOverlay={passageOverlays(editableRun, editing, editor, original)}
        />
        {passages.activeRun ? (
          <PassageEditorPanel
            editor={editor}
            size={passages.size}
            failed={passages.failed}
            translated={translatedPage.has(editor.page)}
            runId={passages.activeRun.id}
            language={passages.activeRun.options.target_language}
            close={passages.close}
          />
        ) : panelOpen ? (
          <RunPanel
            file={file}
            runs={runs}
            shownRunId={run?.id ?? null}
            onShow={state.showRun}
            onChanged={() => void runsQuery.refetch()}
          />
        ) : null}
      </div>
      {editing ? (
        <PassageToolbar editor={editor} />
      ) : (
        <StatusBar page={state.page} pageCount={pageCount} zoom={state.zoom} latest={runs[0] ?? null} />
      )}
    </div>
  )
}

export default Workspace
