import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'
import type { Run, TextBlock } from '../../../shared/models/api'
import { editedPages } from '../../../shared/utils/storage/editedPages'
import { isRunSettled, renderingSucceeded } from '../../../shared/utils/runs/runEvents'
import type { PageSize, PassageDraft, PassageValues } from '../models/passageEditor'
import { useTextEdits } from '../stores/useTextEdits'
import {
  fitBox,
  hasPassageChange,
  isValidPassage,
  isValidPassageText,
  newPassage,
  passageValues,
  sameBox,
  samePassageDraft,
} from '../utils/passageDraft'
import { usePageBlocks } from './usePageBlocks'

type Selection = {
  runId: string
  page: number
  snapshots: PassageDraft[]
  index: number
  resizing?: PassageDraft
}

const startSelection = (runId: string, page: number, draft: PassageDraft): Selection => ({
  runId,
  page,
  snapshots: [draft],
  index: 0,
})

const currentDraft = (selection: Selection) => selection.resizing ?? selection.snapshots[selection.index]

const recordDraft = (selection: Selection, draft: PassageDraft): Selection => {
  const { snapshots, index } = selection
  if (samePassageDraft(snapshots[index], draft)) return { ...selection, resizing: undefined }
  return { ...selection, snapshots: [...snapshots.slice(0, index + 1), draft], index: index + 1, resizing: undefined }
}

const writePassage = (runId: string, page: number, draft: PassageDraft) => {
  const { block, values } = draft
  const pagePath = { run_id: runId, page }
  if (!block)
    return unwrap(apiClient.POST('/runs/{run_id}/pages/{page}/blocks', { params: { path: pagePath }, body: values }))
  const params = { path: { ...pagePath, block_id: block.id } }
  if (draft.remove || draft.reset)
    return unwrap(apiClient.DELETE('/runs/{run_id}/pages/{page}/blocks/{block_id}/edit', { params }))
  return unwrap(
    apiClient.PUT('/runs/{run_id}/pages/{page}/blocks/{block_id}/edit', {
      params,
      body: { ...values, bbox: sameBox(block.bbox, values.bbox) ? undefined : values.bbox },
    }),
  )
}

const usePassageSelection = (runId: string, visiblePage: number, locked: boolean, clearFeedback: () => void) => {
  const [selection, setSelection] = useState<Selection | null>(null)
  const active = selection?.runId === runId ? selection : null
  const dirty = Boolean(active && hasPassageChange(currentDraft(active)))
  const page = active && (dirty || active.resizing) ? active.page : visiblePage
  const selected = active?.page === page ? active : null
  const draft = selected ? currentDraft(selected) : null
  const canUndo = Boolean(selected && !locked && !selected.resizing && selected.index > 0)
  const canRedo = Boolean(selected && !locked && !selected.resizing && selected.index < selected.snapshots.length - 1)

  const assign = (draft: PassageDraft) => {
    clearFeedback()
    setSelection(startSelection(runId, page, draft))
  }
  const cancel = () => {
    clearFeedback()
    setSelection(null)
  }
  const updateSelection = (update: (current: Selection) => Selection) => {
    setSelection((current) => current?.runId === runId && current.page === page ? update(current) : current)
  }
  const edit = (update: (current: Selection) => Selection) => {
    if (!draft || locked) return
    clearFeedback()
    updateSelection(update)
  }
  const choose = (block: TextBlock) => assign({ block, values: passageValues(block) })
  const change = (values: Partial<PassageValues>) => edit((current) => {
    const draft = currentDraft(current)
    return recordDraft(current, { block: draft.block, values: { ...draft.values, ...values } })
  })
  const resize = (bbox: PassageValues['bbox'], size: PageSize) => edit((current) => {
    const draft = currentDraft(current)
    const next = { block: draft.block, values: { ...draft.values, bbox: fitBox(bbox, size) } }
    return current.resizing ? { ...current, resizing: next } : recordDraft(current, next)
  })
  const beginResize = () => {
    if (draft && !locked) updateSelection((current) => ({ ...current, resizing: currentDraft(current) }))
  }
  const endResize = () => updateSelection((current) => current.resizing ? recordDraft(current, current.resizing) : current)
  const undo = () => {
    if (canUndo) edit((current) => ({ ...current, index: Math.max(0, current.index - 1) }))
  }
  const redo = () => {
    if (canRedo) edit((current) => ({ ...current, index: Math.min(current.snapshots.length - 1, current.index + 1) }))
  }
  const restore = () => {
    if (!draft?.block) return
    const block = draft.block
    edit((current) => {
      const translated_text = block.original_translated_text ?? block.translated_text
      const next = { block, values: { ...currentDraft(current).values, translated_text, show_original: false } }
      return recordDraft(current, { ...next, reset: !isValidPassageText(translated_text) })
    })
  }
  const remove = () => {
    if (!draft?.block) return
    const block = draft.block
    edit((current) => {
      const draft = currentDraft(current)
      const next = block.added
        ? { ...draft, remove: true }
        : { block, values: { ...draft.values, show_original: !draft.values.show_original } }
      return recordDraft(current, next)
    })
  }
  return {
    page,
    draft,
    dirty,
    canUndo,
    canRedo,
    choose,
    change,
    resize,
    beginResize,
    endResize,
    undo,
    redo,
    restore,
    remove,
    cancel,
    add: (size: PageSize) => assign(newPassage(size)),
  }
}

export const usePassageEditor = (run: Run | null, visiblePage: number, canEdit: boolean) => {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState<Error | null>(null)
  const open = useTextEdits((state) => state.open)
  const settlePages = useTextEdits((state) => state.settlePages)
  const previews = useTextEdits((state) => (state.runId === run?.id ? state.previews : null))
  const runId = run?.id ?? ''
  const saving = status === 'saving'
  const locked = saving || Boolean(run?.rendering)
  const selection = usePassageSelection(runId, visiblePage, locked, () => {
    setError(null)
    setStatus('idle')
  })
  const { page, draft, dirty } = selection
  const passages = usePageBlocks(runId, page, canEdit)
  const valid = draft !== null && isValidPassage(draft)

  useEffect(() => {
    if (runId) open(runId)
  }, [open, runId])

  useEffect(() => {
    if (run && isRunSettled(run)) settlePages(run.id, renderingSucceeded(run))
  }, [run, settlePages])

  const save = async () => {
    if (!draft || !dirty || !valid || locked) return
    setStatus('saving')
    setError(null)
    try {
      const next = await writePassage(runId, page, draft)
      const edits = useTextEdits.getState()
      edits.rememberPreview(runId, page, next.id, draft.block?.bbox ?? null)
      if (edits.runId === runId) edits.markEdited(page)
      else editedPages.set(runId, [...new Set([...editedPages.get(runId), page])])
      const key = queryKeys.pageBlocks(runId, page)
      await queryClient.cancelQueries({ queryKey: key })
      queryClient.setQueryData<TextBlock[]>(key, (blocks) => {
        // An evicted page needs a full fetch when reopened, not a one-block cache.
        if (!blocks) return undefined
        const others = blocks.filter((block) => block.id !== next.id)
        return draft.remove ? others : [...others, next].toSorted((a, b) => a.order - b.order)
      })
      void queryClient.invalidateQueries({ queryKey: queryKeys.blockHistory(runId, page, next.id) })
      if (draft.remove) selection.cancel()
      else selection.choose(next)
      setStatus('saved')
    } catch (caught) {
      setStatus('idle')
      setError(caught as Error)
    }
  }

  return {
    ...selection,
    passages,
    previews,
    saving,
    saved: status === 'saved',
    locked,
    valid,
    error,
    save,
  }
}

export type PassageEditor = ReturnType<typeof usePassageEditor>
