import { create } from 'zustand'
import { editedPages } from '../../../shared/utils/storage/editedPages'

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
  clearPages: (pages: number[]) => void
}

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
    const next = [...pendingPages, page].toSorted((a, b) => a - b)
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },

  clearPages: (pages) => {
    const { runId, pendingPages } = get()
    if (!runId) return
    const cleared = new Set(pages)
    const next = pendingPages.filter((page) => !cleared.has(page))
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },
}))
