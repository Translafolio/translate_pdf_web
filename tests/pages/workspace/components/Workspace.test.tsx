import { act, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Workspace from '@/pages/workspace/components/Workspace'
import type { PdfFile, Run } from '@/shared/models/api'
import { completedRun, makeFile, runningRun } from '@support/factories'

type Props = Record<string, any> // oxlint-disable-line no-explicit-any
const h = vi.hoisted(() => {
  const state = {
    view: 'original',
    zoom: 100,
    page: 1,
    translatedRun: null as unknown,
    pages: [1, 2, 3],
    translatedPages: [1, 2],
    partial: false,
    showAll: false,
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    setShowAll: vi.fn(),
    setPage: vi.fn(),
    showRun: vi.fn(),
    goTo: vi.fn((page: number) => page),
    neighbor: vi.fn((step: number) => (step === 1 ? 2 : null)) as (step: number) => number | null,
  }
  return {
    state,
    runsQuery: { runs: undefined as unknown, refetch: vi.fn() },
    downloads: { error: null as string | null, original: vi.fn(), translation: vi.fn() },
    documents: {
      original: null as unknown,
      translated: null as unknown,
      translatedPage: new Map(),
      aspect: 1.4,
      preview: null as unknown,
      download: null as unknown,
      openError: null as unknown,
    },
    wide: { value: false },
    keys: { current: null as null | Record<string, () => void> },
    documentsArgs: [] as unknown[],
    stateArgs: [] as unknown[],
    editor: { page: 1, dirty: false, saving: false, previews: null as unknown, cancel: vi.fn() },
    editorArgs: [] as unknown[],
    sizeArgs: [] as unknown[],
    scrollIntoView: vi.fn(),
    seen: {} as Record<string, Props>,
  }
})
const { stub } = vi.hoisted(() => ({
  stub: (name: string, key: string) => ({
    default: (props: Record<string, any>) => {
      // oxlint-disable-line no-explicit-any
      h.seen[key] = props
      return createElement('span', null, name)
    },
  }),
}))
vi.mock('@/shared/hooks/useRuns', () => ({ useLiveFileRuns: () => h.runsQuery }))
vi.mock('@/shared/hooks/useFileActions', () => ({ useDocumentDownloads: () => h.downloads }))
vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useMediaQuery: (query: string) => {
    h.seen.query = { query }
    return h.wide.value
  },
}))
vi.mock('@/pages/workspace/hooks/useWorkspaceState', () => ({
  useWorkspaceState: (...args: unknown[]) => {
    h.stateArgs = args
    return h.state
  },
}))
vi.mock('@/pages/workspace/hooks/useWorkspaceDocuments', () => ({
  useWorkspaceDocuments: (...args: unknown[]) => {
    h.documentsArgs = args
    return h.documents
  },
}))
vi.mock('@/pages/workspace/hooks/usePassageEditor', () => ({
  usePassageEditor: (...args: unknown[]) => {
    h.editorArgs = args
    return h.editor
  },
}))
vi.mock('@/pages/workspace/hooks/usePassageSize', () => ({
  usePassageSize: (...args: unknown[]) => {
    h.sizeArgs = args
    return { size: null, failed: false }
  },
}))
vi.mock('@/pages/workspace/hooks/useWorkspaceKeys', () => ({
  useWorkspaceKeys: (keys: Record<string, () => void>) => {
    h.keys.current = keys
  },
}))
vi.mock('@/pages/workspace/components/PageCanvas', async () => {
  const { createElement } = await import('react')
  return {
    default: (props: Props) => {
      h.seen.canvas = props
      return createElement(
        'div',
        { ref: props.scrollRef, 'data-testid': 'canvas' },
        createElement('div', {
          'data-page': '3',
          ref: (element: HTMLElement | null) => {
            if (element) element.scrollIntoView = h.scrollIntoView
          },
        }),
      )
    },
  }
})
vi.mock('@/pages/workspace/components/ThumbnailRail', () => stub('rail', 'rail'))
vi.mock('@/pages/workspace/components/RunPanel', () => stub('run-panel', 'panel'))
vi.mock('@/pages/workspace/components/WorkspaceToolbar', () => stub('toolbar', 'toolbar'))
vi.mock('@/pages/workspace/components/StatusBar', () => stub('status-bar', 'status'))
vi.mock('@/pages/workspace/components/WorkspaceAlerts', () => stub('alerts', 'alerts'))
vi.mock('@/pages/workspace/components/PartialRunBar', () => stub('partial-bar', 'partial'))
vi.mock('@/pages/workspace/components/PassageEditorPanel', () => stub('passage-editor', 'editor'))
vi.mock('@/pages/workspace/components/PassageOverlay', () => stub('passage-overlay', 'overlay'))
vi.mock('@/pages/workspace/components/UpdatePdfBar', () => stub('update-pdf', 'update'))

const file = makeFile({ id: 'file-1', name: 'Report.pdf', page_count: 3, latest_run: null }) as PdfFile
const show = (target: PdfFile = file) => render(<Workspace file={target} />)

beforeEach(() => {
  vi.clearAllMocks()
  Object.assign(h.state, { view: 'original', page: 1, translatedRun: null, partial: false, showAll: false })
  h.state.neighbor = (step) => (step === 1 ? 2 : null)
  h.state.goTo.mockImplementation((page: number) => page)
  h.runsQuery.runs = undefined
  h.downloads.error = null
  Object.assign(h.documents, { original: null, translated: null, preview: null, download: null, openError: null })
  h.documents.translatedPage = new Map()
  Object.assign(h.editor, { page: 1, dirty: false, saving: false, previews: null })
  h.wide.value = false
  h.keys.current = null
  h.seen = {}
})

describe('Workspace', () => {
  it('names the page with the document, and shows the toolbar, thumbnails, canvas and status bar', () => {
    show()
    expect(screen.getByRole('heading', { level: 1, name: 'Report.pdf' })).toBeInTheDocument()
    expect(screen.getByText('toolbar')).toBeInTheDocument()
    expect(screen.getByText('rail')).toBeInTheDocument()
    expect(screen.getByTestId('canvas')).toBeInTheDocument()
    expect(screen.getByText('status-bar')).toBeInTheDocument()
    expect(screen.getByText('alerts')).toBeInTheDocument()
  })

  describe('runs', () => {
    it("reads the document's runs and its translated page count from the state", () => {
      const runs = [completedRun()]
      h.runsQuery.runs = runs
      show()
      expect(h.stateArgs).toEqual([runs, 3])
    })

    it("falls back to the file's latest run until the runs arrive", () => {
      const latest = completedRun({ id: 'latest' })
      h.wide.value = true
      show(makeFile({ page_count: 3, latest_run: latest }) as PdfFile)
      expect(h.seen.panel?.runs).toEqual([latest])
      expect(h.seen.status?.latest).toBe(latest)
      expect(h.stateArgs[0]).toBeUndefined()
    })

    it('has no runs for a document that was never translated', () => {
      h.wide.value = true
      show()
      expect(h.seen.panel?.runs).toEqual([])
      expect(h.seen.status?.latest).toBeNull()
    })

    it('shows the newest run in the status bar', () => {
      const runs = [runningRun({ id: 'new' }), completedRun({ id: 'old' })]
      h.runsQuery.runs = runs
      show()
      expect(h.seen.status).toMatchObject({ page: 1, pageCount: 3, zoom: 100, latest: runs[0] })
    })
  })

  describe('documents', () => {
    it("opens the file's PDFs for the shown run and view", () => {
      const run = completedRun({ id: 'shown' })
      h.state.translatedRun = run
      h.state.view = 'split'
      show()
      expect(h.documentsArgs).toEqual([file, run, 'split', 0])
    })

    it('hands the canvas and the thumbnails what was opened', () => {
      Object.assign(h.documents, {
        original: 'original-pdf',
        translated: 'translated-pdf',
        preview: 'preview.png',
        download: { loaded: 1, total: 2 },
      })
      show()
      expect(h.seen.canvas).toMatchObject({
        view: 'original',
        pages: [1, 2, 3],
        original: 'original-pdf',
        translated: 'translated-pdf',
        translatedPage: h.documents.translatedPage,
        aspect: 1.4,
        preview: 'preview.png',
        download: { loaded: 1, total: 2 },
        zoom: 100,
        page: 1,
      })
      expect(h.seen.rail).toMatchObject({ document: 'original-pdf', preview: 'preview.png', pageCount: 3, page: 1 })
    })

    it('records the page in view as the canvas scrolls', () => {
      show()
      h.seen.canvas?.onPageInView(2)
      expect(h.state.setPage).toHaveBeenCalledWith(2)
    })

    it('opens the PDFs again when asked to retry', () => {
      h.documents.openError = new Error('offline')
      show()
      expect(h.documentsArgs[3]).toBe(0)
      act(() => h.seen.alerts?.onRetryOpen())
      expect(h.documentsArgs[3]).toBe(1)
    })
  })

  describe('alerts', () => {
    it('passes on the download and open errors', () => {
      h.downloads.error = 'The file is gone.'
      h.documents.openError = new Error('offline')
      show()
      expect(h.seen.alerts).toMatchObject({
        downloadError: 'The file is gone.',
        openError: h.documents.openError,
        rendering: false,
      })
    })

    it('says the pages render again while a translation is shown', () => {
      h.state.translatedRun = completedRun({ rendering: true })
      h.state.view = 'translated'
      show()
      expect(h.seen.alerts?.rendering).toBe(true)
    })

    it('does not say so in the original view', () => {
      h.state.translatedRun = completedRun({ rendering: true })
      show()
      expect(h.seen.alerts?.rendering).toBe(false)
    })

    it('does not say so when the shown run is not rendering', () => {
      h.state.translatedRun = completedRun()
      h.state.view = 'translated'
      show()
      expect(h.seen.alerts?.rendering).toBe(false)
    })
  })

  describe('partial translation', () => {
    it('says which pages were translated, and can bring the others back', () => {
      Object.assign(h.state, { partial: true, view: 'translated', showAll: true })
      show()
      expect(h.seen.partial).toMatchObject({ translated: [1, 2], pageCount: 3, showAll: true })
      h.seen.partial?.onShowAllChange(false)
      expect(h.state.setShowAll).toHaveBeenCalledWith(false)
    })

    it('marks the translated pages in the thumbnails', () => {
      Object.assign(h.state, { partial: true, view: 'translated' })
      show()
      expect(h.seen.rail?.translated).toEqual([1, 2])
    })

    it('says nothing in the original view', () => {
      Object.assign(h.state, { partial: true, view: 'original' })
      show()
      expect(screen.queryByText('partial-bar')).not.toBeInTheDocument()
    })

    it('says nothing when every page was translated', () => {
      Object.assign(h.state, { partial: false, view: 'translated' })
      show()
      expect(screen.queryByText('partial-bar')).not.toBeInTheDocument()
      expect(h.seen.rail?.translated).toBeNull()
    })
  })

  describe('run panel', () => {
    it('is hidden on a narrow screen until it is asked for', () => {
      show()
      expect(screen.queryByText('run-panel')).not.toBeInTheDocument()
      expect(h.seen.query).toEqual({ query: '(min-width: 1180px)' })
      expect(h.seen.toolbar?.panelOpen).toBe(false)
      act(() => h.seen.toolbar?.onTogglePanel())
      expect(screen.getByText('run-panel')).toBeInTheDocument()
      expect(h.seen.toolbar?.panelOpen).toBe(true)
    })

    it('shows on a wide screen until it is closed', () => {
      h.wide.value = true
      show()
      expect(screen.getByText('run-panel')).toBeInTheDocument()
      act(() => h.seen.toolbar?.onTogglePanel())
      expect(screen.queryByText('run-panel')).not.toBeInTheDocument()
    })

    it('knows the shown run, and shows another', () => {
      const run = completedRun({ id: 'shown' })
      h.wide.value = true
      h.state.translatedRun = run
      show()
      expect(h.seen.panel).toMatchObject({ file, shownRunId: 'shown' })
      h.seen.panel?.onShow(run)
      expect(h.state.showRun).toHaveBeenCalledWith(run)
    })

    it('has no shown run before one is translated', () => {
      h.wide.value = true
      show()
      expect(h.seen.panel?.shownRunId).toBeNull()
    })

    it('reloads the runs when one changes', () => {
      h.wide.value = true
      show()
      h.seen.panel?.onChanged()
      expect(h.runsQuery.refetch).toHaveBeenCalledTimes(1)
    })

    it('marks the body while it is open', () => {
      h.wide.value = true
      const { container } = show()
      expect(container.querySelector('[data-panel="true"]')).toBeInTheDocument()
    })

    it('does not mark the body while it is closed', () => {
      const { container } = show()
      expect(container.querySelector('[data-panel]')).not.toBeInTheDocument()
    })
  })

  describe('downloads', () => {
    it('downloads the original, and a translation', () => {
      const run = completedRun() as Run
      show()
      h.seen.toolbar?.onDownloadOriginal(file)
      h.seen.toolbar?.onDownloadTranslation(file, run)
      expect(h.downloads.original).toHaveBeenCalledWith(file)
      expect(h.downloads.translation).toHaveBeenCalledWith(file, run)
    })
  })

  describe('moving between pages', () => {
    it('scrolls the canvas to a page it goes to', () => {
      show()
      h.seen.toolbar?.onGoTo(3)
      expect(h.state.goTo).toHaveBeenCalledWith(3)
      expect(h.scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    })

    it('scrolls to the page the state went to, which can differ from the one asked for', () => {
      h.state.goTo.mockReturnValue(3)
      show()
      h.seen.rail?.onSelect(9)
      expect(h.state.goTo).toHaveBeenCalledWith(9)
      expect(h.scrollIntoView).toHaveBeenCalledTimes(1)
    })

    it('does not fail for a page that is not on the canvas yet', () => {
      h.state.goTo.mockReturnValue(7)
      show()
      h.seen.toolbar?.onGoTo(7)
      expect(h.scrollIntoView).not.toHaveBeenCalled()
    })

    it('scrolls to the page that was hidden once it is back, when the canvas restores it', () => {
      show()
      h.seen.canvas?.onRestore(3)
      expect(h.state.goTo).not.toHaveBeenCalled()
      expect(h.scrollIntoView).toHaveBeenCalledTimes(1)
    })

    it('steps to the page after, and to the page before', () => {
      h.state.neighbor = (step) => (step === 1 ? 3 : 2)
      show()
      h.seen.toolbar?.onStep(1)
      expect(h.state.goTo).toHaveBeenLastCalledWith(3)
      h.seen.rail?.onStep(-1)
      expect(h.state.goTo).toHaveBeenLastCalledWith(2)
    })

    it('stays put at the end of the pages', () => {
      show()
      h.seen.toolbar?.onStep(-1)
      expect(h.state.goTo).not.toHaveBeenCalled()
    })
  })

  describe('keys', () => {
    it('steps with the page keys and zooms with the zoom keys', () => {
      h.state.neighbor = () => 2
      show()
      h.keys.current?.nextPage?.()
      h.keys.current?.previousPage?.()
      expect(h.state.goTo).toHaveBeenCalledTimes(2)
      h.keys.current?.zoomIn?.()
      h.keys.current?.zoomOut?.()
      expect(h.state.zoomIn).toHaveBeenCalledTimes(1)
      expect(h.state.zoomOut).toHaveBeenCalledTimes(1)
    })
  })
})

describe('passage editing in the viewer', () => {
  it('offers editing for the shown translation and opens the editor on its page', () => {
    const run = completedRun({ id: 'translated' })
    Object.assign(h.state, { view: 'translated', translatedRun: run, page: 3 })
    Object.assign(h.documents, { translated: 'pdf', translatedPage: new Map([[3, 1]]) })
    h.editor.page = 3
    h.wide.value = true
    const { container } = show()
    expect(h.seen.toolbar?.edit).toMatchObject({ active: false, disabled: false })
    expect(h.editorArgs).toEqual([run, 3, false])
    expect(h.seen.canvas?.passageOverlay(3)).toBeUndefined()
    expect(screen.getByText('run-panel')).toBeInTheDocument()
    act(() => h.seen.toolbar?.edit.toggle())
    expect(h.editorArgs).toEqual([run, 3, true])
    expect(h.sizeArgs).toEqual(['pdf', 1])
    expect(container.querySelector('[data-editor]')).toBeInTheDocument()
    expect(h.seen.editor).toMatchObject({ translated: true, runId: run.id })
    expect(screen.queryByText('run-panel')).not.toBeInTheDocument()
    expect(h.seen.canvas?.passageOverlay(3)('page canvas').props).toMatchObject({
      runId: run.id,
      page: 3,
      editor: h.editor,
      surface: 'page canvas',
    })
    expect(h.seen.canvas?.passageOverlay(2)).toBeUndefined()
    act(() => h.seen.editor?.close())
    expect(h.editor.cancel).toHaveBeenCalledOnce()
    expect(screen.queryByText('passage-editor')).not.toBeInTheDocument()
    expect(screen.getByText('run-panel')).toBeInTheDocument()
  })

  it('replays saved changes on translated pages even outside edit mode', () => {
    const run = completedRun({ id: 'translated' })
    Object.assign(h.state, { view: 'split', translatedRun: run, page: 2 })
    const saved = { b1: { x: 1, y: 1, width: 10, height: 10 } }
    h.editor.previews = { 2: saved }
    show()
    expect(h.seen.canvas?.passageOverlay(2)('canvas').props).toMatchObject({ saved, editor: undefined })
    expect(h.seen.canvas?.passageOverlay(3)).toBeUndefined()
    expect(h.seen.update).toMatchObject({ file, run, blocked: false })
  })

  it('blocks leaving edit mode with a dirty draft and reports skipped pages', () => {
    const run = completedRun()
    Object.assign(h.state, { view: 'translated', translatedRun: run, page: 2 })
    h.editor.page = 2
    const { rerender } = show()
    act(() => h.seen.toolbar?.edit.toggle())
    expect(h.editorArgs).toEqual([run, 2, false])
    expect(h.seen.editor?.translated).toBe(false)
    h.editor.dirty = true
    rerender(<Workspace file={file} />)
    expect(h.seen.toolbar?.edit.disabled).toBe(true)
    expect(h.seen.update?.blocked).toBe(true)
    h.editor.dirty = false
    h.editor.saving = true
    rerender(<Workspace file={file} />)
    expect(h.seen.toolbar?.edit.disabled).toBe(true)
  })
})
