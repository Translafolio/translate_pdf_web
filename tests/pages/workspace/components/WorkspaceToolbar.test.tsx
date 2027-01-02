import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import WorkspaceToolbar, { type WorkspaceToolbarProps } from '@/pages/workspace/components/WorkspaceToolbar'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { WorkspaceState } from '@/pages/workspace/hooks/useWorkspaceState'
import type { PdfFile, Run } from '@/shared/models/api'
import { completedRun, makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

type Navigator = {
  page: number
  pageCount: number
  onGoTo: (page: number) => void
  onPrevious: (() => void) | null
  onNext: (() => void) | null
}
type Download = {
  file: PdfFile
  run: Run | null
  onOriginal: (file: PdfFile) => void
  onTranslation: (file: PdfFile, run: Run) => void
}
const { seen } = vi.hoisted(() => ({
  seen: {
    zoom: null as unknown,
    navigator: null as null | Navigator,
    popover: null as null | { page: number; fileId: string },
    download: null as null | Download,
  },
}))
vi.mock('@/pages/workspace/components/ZoomControl', () => ({
  default: ({ state }: { state: unknown }) => {
    seen.zoom = state
    return 'zoom-control'
  },
}))
vi.mock('@/pages/workspace/components/PageNavigator', () => ({
  default: (props: Navigator) => {
    seen.navigator = props
    return 'page-navigator'
  },
}))
vi.mock('@/pages/workspace/components/TranslatePopover', () => ({
  default: ({ file, page }: { file: PdfFile; page: number }) => {
    seen.popover = { page, fileId: file.id }
    return 'translate-popover'
  },
}))
vi.mock('@/pages/workspace/components/DownloadMenu', () => ({
  default: (props: Download) => {
    seen.download = props
    return 'download-menu'
  },
}))

const file = makeFile({ id: 'file-1', name: 'Report.pdf', page_count: 5 })
const makeState = (changes: Partial<WorkspaceState> = {}) =>
  ({
    page: 2,
    view: 'original',
    translatedRun: null,
    setView: vi.fn(),
    neighbor: (step: 1 | -1) => (step === 1 ? 3 : 1),
    ...changes,
  }) as unknown as WorkspaceState

const show = async (state: WorkspaceState, changes: Partial<WorkspaceToolbarProps> = {}) => {
  const handlers = {
    onGoTo: vi.fn(),
    onStep: vi.fn(),
    onTogglePanel: vi.fn(),
    onDownloadOriginal: vi.fn(),
    onDownloadTranslation: vi.fn(),
  }
  await renderPage(<WorkspaceToolbar file={file} state={state} panelOpen={false} {...handlers} {...changes} />, {
    path: '/documents/$fileId/view',
    url: '/documents/file-1/view',
  })
  return handlers
}

beforeEach(() => {
  vi.clearAllMocks()
  seen.zoom = null
  seen.navigator = null
  seen.popover = null
  seen.download = null
})

describe('WorkspaceToolbar', () => {
  it('is a toolbar that names the document and links back to it', async () => {
    await show(makeState())
    expect(screen.getByRole('toolbar', { name: WORKSPACE_COPY.toolbar })).toBeInTheDocument()
    expect(screen.getByText('Report.pdf')).toHaveAttribute('title', 'Report.pdf')
    expect(screen.getByRole('link', { name: WORKSPACE_COPY.back })).toHaveAttribute('href', '/documents/file-1')
  })

  it('gives the zoom control the state', async () => {
    const state = makeState()
    await show(state)
    expect(seen.zoom).toBe(state)
  })

  it('tells the translate popover which document and page it is on', async () => {
    await show(makeState({ page: 4 }))
    expect(seen.popover).toEqual({ fileId: 'file-1', page: 4 })
  })

  describe('page navigator', () => {
    it('shows the page and the page count, and goes to a page', async () => {
      const { onGoTo } = await show(makeState())
      expect(seen.navigator).toMatchObject({ page: 2, pageCount: 5 })
      seen.navigator?.onGoTo(4)
      expect(onGoTo).toHaveBeenCalledWith(4)
    })

    it('steps to the page before and after', async () => {
      const { onStep } = await show(makeState())
      seen.navigator?.onPrevious?.()
      seen.navigator?.onNext?.()
      expect(onStep).toHaveBeenNthCalledWith(1, -1)
      expect(onStep).toHaveBeenNthCalledWith(2, 1)
    })

    it('has no way back from the first page, nor forward from the last', async () => {
      await show(makeState({ neighbor: (() => null) as never }))
      expect(seen.navigator?.onPrevious).toBeNull()
      expect(seen.navigator?.onNext).toBeNull()
    })
  })

  describe('view', () => {
    it('offers the original only while nothing is translated', async () => {
      await show(makeState())
      expect(screen.getByRole('radio', { name: WORKSPACE_COPY.views.original })).toBeEnabled()
      expect(screen.getByRole('radio', { name: WORKSPACE_COPY.views.translated })).toBeDisabled()
      expect(screen.getByRole('radio', { name: WORKSPACE_COPY.views.split })).toBeDisabled()
    })

    it('offers all three once a run is translated, and changes the view', async () => {
      const setView = vi.fn()
      await show(makeState({ translatedRun: completedRun(), setView }))
      expect(screen.getByRole('radio', { name: WORKSPACE_COPY.views.original })).toBeChecked()
      await userEvent.click(screen.getByRole('radio', { name: WORKSPACE_COPY.views.split }))
      expect(setView).toHaveBeenCalledWith('split')
    })
  })

  describe('download', () => {
    it('downloads the original or the shown translation', async () => {
      const run = completedRun()
      const { onDownloadOriginal, onDownloadTranslation } = await show(makeState({ translatedRun: run }))
      expect(seen.download?.file).toBe(file)
      expect(seen.download?.run).toBe(run)
      seen.download?.onOriginal(file)
      seen.download?.onTranslation(file, run)
      expect(onDownloadOriginal).toHaveBeenCalledWith(file)
      expect(onDownloadTranslation).toHaveBeenCalledWith(file, run)
    })

    it('has no translation to offer before one exists', async () => {
      await show(makeState())
      expect(seen.download?.run).toBeNull()
    })
  })

  describe('run panel button', () => {
    it('offers to show the panel while it is hidden', async () => {
      const { onTogglePanel } = await show(makeState(), { panelOpen: false })
      const button = screen.getByRole('button', { name: WORKSPACE_COPY.showPanel })
      expect(button).toHaveAttribute('aria-pressed', 'false')
      await userEvent.click(button)
      expect(onTogglePanel).toHaveBeenCalledTimes(1)
    })

    it('offers to hide the panel while it shows', async () => {
      await show(makeState(), { panelOpen: true })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.hidePanel })).toHaveAttribute('aria-pressed', 'true')
    })
  })
})

it('offers a button to edit the translation and uses the editor instead of the run panel toggle', async () => {
  const toggle = vi.fn()
  const state = makeState({ view: 'translated', translatedRun: completedRun() })
  await show(state, { edit: { active: false, disabled: false, toggle } })
  const edit = screen.getByRole('button', { name: 'Edit translation' })
  expect(edit).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(edit)
  expect(toggle).toHaveBeenCalledOnce()
})

it('disables the active edit button when a draft needs to be saved or discarded', async () => {
  await show(makeState(), { edit: { active: true, disabled: true, toggle: vi.fn() } })
  const edit = screen.getByRole('button', { name: 'Edit translation' })
  expect(edit).toHaveAttribute('aria-pressed', 'true')
  expect(edit).toBeDisabled()
  expect(screen.queryByRole('button', { name: WORKSPACE_COPY.showPanel })).not.toBeInTheDocument()
})

it('locks the view while editing, even if the user attempts to switch', async () => {
  const setView = vi.fn()
  await show(makeState({ translatedRun: completedRun(), view: 'translated', setView }), {
    edit: { active: true, disabled: true, toggle: vi.fn() },
  })
  for (const name of [WORKSPACE_COPY.views.original, WORKSPACE_COPY.views.split]) {
    const radio = screen.getByRole('radio', { name })
    expect(radio).toBeDisabled()
    await userEvent.click(radio)
  }
  expect(setView).not.toHaveBeenCalled()
})
