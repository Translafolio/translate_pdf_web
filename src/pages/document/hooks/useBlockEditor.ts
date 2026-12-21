import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { TextBlock } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'
import { useTextEdits } from '../stores/useTextEdits'

/** Typing pauses this long before a block is saved (PLAN.md §5.3). */
const SAVE_DELAY_MS = 800

const hasText = (value: string) => /\S/.test(value)

/**
 * The text of one block, saved automatically after a pause in typing. Saves
 * run one after another, and unsaved text is never discarded on error.
 */
export const useBlockEditor = (runId: string, block: TextBlock) => {
  const queryClient = useQueryClient()
  const setSave = useTextEdits((state) => state.setSave)
  const markEdited = useTextEdits((state) => state.markEdited)
  const [text, setText] = useState(block.translated_text)
  const [edited, setEdited] = useState(block.edited)
  const timer = useRef<number | null>(null)
  const queue = useRef<Promise<void> | null>(null)
  const saved = useRef(block.translated_text)
  const latest = useRef(block.translated_text)

  const storeBlock = (next: TextBlock) => {
    saved.current = next.translated_text
    setEdited(next.edited)
    markEdited(block.page)
    queryClient.setQueryData<TextBlock[]>(queryKeys.pageBlocks(runId, block.page), (blocks) =>
      blocks?.map((item) => (item.id === next.id ? next : item)),
    )
  }

  const send = async (value: string) => {
    if (value === saved.current || !hasText(value)) {
      if (latest.current === value) setSave(block.id, null)
      return
    }
    setSave(block.id, 'saving')
    try {
      const next = await unwrap(
        apiClient.PUT('/runs/{run_id}/pages/{page}/blocks/{block_id}/edit', {
          params: { path: { run_id: runId, page: block.page, block_id: block.id } },
          body: { translated_text: value },
        }),
      )
      storeBlock(next)
      if (latest.current === value) setSave(block.id, null)
    } catch {
      setSave(block.id, 'failed', () => save(latest.current))
    }
  }

  /** Runs saves and reverts one after another. */
  const enqueue = (work: () => Promise<void>) => {
    queue.current = (queue.current ?? Promise.resolve()).then(work)
  }

  const save = (value: string) => enqueue(() => send(value))

  const flush = () => {
    if (timer.current === null) return
    window.clearTimeout(timer.current)
    timer.current = null
    save(latest.current)
  }

  const change = (value: string) => {
    setText(value)
    latest.current = value
    setSave(block.id, value === saved.current ? null : 'saving')
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = null
      save(value)
    }, SAVE_DELAY_MS)
  }

  const revert = () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    enqueue(async () => {
      setSave(block.id, 'saving')
      try {
        const next = await unwrap(
          apiClient.DELETE('/runs/{run_id}/pages/{page}/blocks/{block_id}/edit', {
            params: { path: { run_id: runId, page: block.page, block_id: block.id } },
          }),
        )
        latest.current = next.translated_text
        setText(next.translated_text)
        storeBlock(next)
        setSave(block.id, null)
      } catch {
        setSave(block.id, 'failed', revert)
      }
    })
  }

  // Leaving the page saves what was typed during the pause.
  const flushOnLeave = useEffectEvent(flush)
  useEffect(() => () => flushOnLeave(), [])

  return { text, edited, empty: !hasText(text), change, flush, revert }
}
