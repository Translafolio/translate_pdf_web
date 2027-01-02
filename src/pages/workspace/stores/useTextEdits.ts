import { create } from 'zustand'
import { editedPages, renderingPages } from '../../../shared/utils/storage/editedPages'
import type { BoundingBox } from '../../../shared/models/api'
import type { PagePreviews } from '../models/passageEditor'
import { passagePreviewStorage } from '../utils/passagePreviewStorage'

type TextEditsState = {
  /** The run whose text is open. */
  runId: string | null
  /** Pages edited since the PDF was last rendered. */
  pendingPages: number[]
  previews: PagePreviews
  open: (runId: string) => void
  markEdited: (page: number) => void
  rememberPreview: (runId: string, page: number, blockId: string, published: BoundingBox | null) => void
  /** The API took these pages to render again. */
  submitPages: (pages: number[]) => void
  /** The render of the submitted pages is over. Without success they are pending again. */
  settlePages: (runId: string, succeeded: boolean) => void
}

const sortedPages = (pages: Iterable<number>) => [...new Set(pages)].toSorted((a, b) => a - b)

/** The save state of the text editor, for its header and "Update PDF" bar. */
export const useTextEdits = create<TextEditsState>((set, get) => ({
  runId: null,
  pendingPages: [],
  previews: {},

  open: (runId) => {
    if (get().runId === runId) return
    set({ runId, pendingPages: editedPages.get(runId), previews: passagePreviewStorage.get(runId) })
  },

  markEdited: (page) => {
    const { runId, pendingPages } = get()
    if (!runId || pendingPages.includes(page)) return
    const next = sortedPages([...pendingPages, page])
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },

  rememberPreview: (runId, page, blockId, published) => {
    const active = get().runId === runId
    const previews = active ? get().previews : passagePreviewStorage.get(runId)
    const blocks = previews[page] ?? {}
    if (Object.hasOwn(blocks, blockId)) return
    const next = { ...previews, [page]: { ...blocks, [blockId]: published } }
    passagePreviewStorage.set(runId, next)
    if (active) set({ previews: next })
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
    if (succeeded) {
      const previews = { ...get().previews }
      for (const page of submitted) delete previews[page]
      passagePreviewStorage.set(runId, previews)
      set({ previews })
      return
    }
    const next = sortedPages([...get().pendingPages, ...submitted])
    editedPages.set(runId, next)
    set({ pendingPages: next })
  },
}))
