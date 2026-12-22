import { create } from 'zustand'
import { editedPages, renderingPages } from '../../../shared/utils/storage/editedPages'

export type SaveState = 'saving' | 'failed'

type TextEditsState = {
  /** The run whose text is open. */
  runId: string | null
  /** Blocks with a save under way or failed, by id. Saved blocks are absent. */
  saves: Record<string, SaveState>
  /** Retries the failed saves; set by each block. */
  retries: Record<string, () => void>
  /** Pages edited since the PDF was last rendered. */
  pendingPages: number[]
  /** Whether anything was saved or tried since the text opened. */
  touched: boolean
  open: (runId: string) => void
  setSave: (blockId: string, state: SaveState | null, retry?: () => void) => void
  markEdited: (page: number) => void
  /** The API took these pages to render again. */
  submitPages: (pages: number[]) => void
  /** The render of the submitted pages is over. Without success they are pending again. */
  settlePages: (runId: string, succeeded: boolean) => void
}

const sortedPages = (pages: Iterable<number>) => [...new Set(pages)].toSorted((a, b) => a - b)

/** The save state of the text editor, for its header and "Update PDF" bar. */
export const useTextEdits = create<TextEditsState>((set, get) => ({
  runId: null,
  saves: {},
  retries: {},
  pendingPages: [],
  touched: false,

  open: (runId) => {
    if (get().runId === runId) return
    set({ runId, saves: {}, retries: {}, pendingPages: editedPages.get(runId), touched: false })
  },

  setSave: (blockId, state, retry) =>
    set((current) => {
      const saves = { ...current.saves }
      const retries = { ...current.retries }
      if (state) saves[blockId] = state
      else delete saves[blockId]
      if (state === 'failed' && retry) retries[blockId] = retry
      else delete retries[blockId]
      return { saves, retries, touched: true }
    }),

  markEdited: (page) => {
    const { runId, pendingPages } = get()
    if (!runId || pendingPages.includes(page)) return
    const next = sortedPages([...pendingPages, page])
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },

  submitPages: (pages) => {
    const { runId, pendingPages } = get()
    if (!runId) return
    const submitted = new Set(pages)
    const next = pendingPages.filter((page) => !submitted.has(page))
    renderingPages.set(runId, pages)
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },

  settlePages: (runId, succeeded) => {
    const submitted = renderingPages.get(runId)
    if (submitted.length === 0 || get().runId !== runId) return
    renderingPages.set(runId, [])
    if (succeeded) return
    const next = sortedPages([...get().pendingPages, ...submitted])
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },
}))
