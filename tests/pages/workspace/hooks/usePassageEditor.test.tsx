import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePassageEditor } from '@/pages/workspace/hooks/usePassageEditor'
import { useTextEdits } from '@/pages/workspace/stores/useTextEdits'
import type { Run } from '@/shared/models/api'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { editedPages, renderingPages } from '@/shared/utils/storage/editedPages'
import { completedRun, makeBlock, runningRun } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const path = '/runs/{run_id}/pages/{page}/blocks/{block_id}/edit'
const pagePath = '/runs/{run_id}/pages/{page}/blocks'
const run = completedRun({ id: 'editor-run' })
const block = makeBlock(4, 1, { bbox: { x: 10, y: 20, width: 40, height: 30 } })
const second = makeBlock(4, 2)
const size = { width: 200, height: 300 }
const options = { run: run as Run | null, page: 4, enabled: true }
const show = (props: Partial<typeof options> = {}) => {
  const { wrapper, queryClient } = createQueryWrapper()
  mockGet({ [pagePath]: [block, second] })
  return {
    queryClient,
    ...renderHook(({ run, page, enabled }) => usePassageEditor(run, page, enabled), {
      wrapper,
      initialProps: { ...options, ...props },
    }),
  }
}

beforeEach(() => {
  localStorage.clear()
  useTextEdits.setState({ runId: null, pendingPages: [], previews: {} })
})

describe('usePassageEditor', () => {
  it('only loads when requested and leaves a closed viewer clean', () => {
    const { result } = show({ run: null, enabled: false })
    expect(result.current).toMatchObject({
      draft: null,
      page: 4,
      dirty: false,
      saving: false,
      valid: false,
      previews: null,
    })
    expect(useTextEdits.getState().runId).toBeNull()
    act(() => result.current.change({ translated_text: 'Ignore' }))
    act(() => result.current.remove())
    act(() => result.current.restore())
    act(() => result.current.beginResize())
    act(() => result.current.endResize())
    act(() => result.current.undo())
    act(() => result.current.redo())
    expect(result.current.draft).toBeNull()
  })

  it('stages text and geometry, keeps the changed page, and cancels without writing', async () => {
    const put = spyApi('PUT')
    const { result, rerender } = show()
    act(() => result.current.choose(block))
    act(() => result.current.change({ translated_text: 'Draft' }))
    act(() => result.current.resize({ x: 210, y: 12, width: 50, height: 40 }, size))
    rerender({ ...options, page: 5 })
    expect(result.current).toMatchObject({
      page: 4,
      dirty: true,
      draft: { values: { translated_text: 'Draft', bbox: { x: 150, y: 12, width: 50, height: 40 } } },
    })
    act(() => result.current.cancel())
    expect(result.current).toMatchObject({ page: 5, draft: null, dirty: false })
    await act(() => result.current.save())
    expect(put).not.toHaveBeenCalled()
  })

  it('moves through draft history and discards redo when edits diverge', () => {
    const { result } = show()
    act(() => result.current.choose(block))
    expect(result.current).toMatchObject({ canUndo: false, canRedo: false })
    act(() => result.current.change({ translated_text: 'First edit' }))
    act(() => result.current.change({ font_size: 24 }))
    act(() => result.current.undo())
    expect(result.current).toMatchObject({
      canUndo: true,
      canRedo: true,
      draft: { values: { translated_text: 'First edit', font_size: null } },
    })
    act(() => result.current.undo())
    expect(result.current).toMatchObject({ dirty: false, canUndo: false, canRedo: true })
    act(() => result.current.redo())
    expect(result.current.draft?.values.translated_text).toBe('First edit')
    act(() => result.current.change({ translated_text: 'First edit' }))
    expect(result.current.canRedo).toBe(true)
    act(() => result.current.change({ translated_text: 'Revised edit' }))
    expect(result.current.canRedo).toBe(false)
    act(() => result.current.choose(second))
    expect(result.current).toMatchObject({ dirty: false, canUndo: false, canRedo: false })
  })

  it('records one geometry change per drag and keeps redo across a drag that returns to its starting box', () => {
    const { result } = show()
    act(() => result.current.choose(block))
    act(() => result.current.change({ translated_text: 'Edited' }))
    const start = block.bbox
    const middle = { ...start, x: 30 }
    const end = { ...start, x: 50 }
    act(() => result.current.beginResize())
    act(() => result.current.resize(middle, size))
    expect(result.current.canUndo).toBe(false)
    act(() => result.current.resize(end, size))
    act(() => result.current.endResize())
    expect(result.current.draft?.values.bbox).toEqual(end)
    act(() => result.current.undo())
    expect(result.current.draft?.values).toMatchObject({ translated_text: 'Edited', bbox: start })
    act(() => {
      result.current.beginResize()
      result.current.resize(end, size)
      result.current.resize(start, size)
      result.current.endResize()
    })
    act(() => result.current.endResize())
    expect(result.current.canRedo).toBe(true)
    act(() => result.current.redo())
    expect(result.current.draft?.values.bbox).toEqual(end)
  })

  it('toggles source visibility as a draft change and sends it with the original translation', async () => {
    const { result } = show()
    const hidden = { ...block, edited: true, show_original: true }
    const put = spyApi('PUT').mockImplementation(() => apiOk(hidden))
    act(() => result.current.choose(block))
    act(() => result.current.remove())
    expect(result.current).toMatchObject({ dirty: true, draft: { values: { show_original: true } } })
    act(() => result.current.remove())
    expect(result.current).toMatchObject({ dirty: false, draft: { values: { show_original: false } } })
    act(() => result.current.undo())
    await act(() => result.current.save())
    expect(put).toHaveBeenCalledWith(path, expect.objectContaining({
      body: expect.objectContaining({ translated_text: block.translated_text, show_original: true }),
    }))
    expect(result.current).toMatchObject({ saved: true, dirty: false, draft: { values: { show_original: true } } })
  })

  it('validates the font size without treating an invalid size as a request to reset the block', async () => {
    const { result } = show()
    const put = spyApi('PUT')
    const reset = spyApi('DELETE')
    act(() => result.current.choose(block))
    act(() => result.current.change({ font_size: 513 }))
    act(() => result.current.restore())
    expect(result.current).toMatchObject({ dirty: true, valid: false })
    await act(() => result.current.save())
    expect(put).not.toHaveBeenCalled()
    expect(reset).not.toHaveBeenCalled()
  })

  it('stores the saved block and published box, and refreshes the cached history', async () => {
    const { result, queryClient } = show()
    await waitFor(() => expect(result.current.passages.data).toEqual([block, second]))
    const history = queryKeys.blockHistory(run.id, 4, block.id)
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const saved = { ...block, edited: true, translated_text: 'A correction' }
    const put = spyApi('PUT').mockImplementation(() => apiOk(saved))
    act(() => result.current.choose(block))
    await act(() => result.current.save())
    expect(put).not.toHaveBeenCalled()
    act(() => result.current.change({ translated_text: 'A correction' }))
    await act(() => result.current.save())
    expect(put).toHaveBeenCalledWith(path, {
      params: { path: { run_id: run.id, page: 4, block_id: block.id } },
      body: {
        translated_text: 'A correction',
        bbox: undefined,
        background_enabled: null,
        background_color: null,
        background_opacity: null,
        text_opacity: null,
        font_size: null,
        show_original: false,
      },
    })
    await waitFor(() => expect(result.current.passages.data).toEqual([saved, second]))
    expect(result.current).toMatchObject({ saved: true, dirty: false, canUndo: false, canRedo: false, previews: { 4: { [block.id]: block.bbox } } })
    expect(useTextEdits.getState().pendingPages).toEqual([4])
    expect(invalidate).toHaveBeenCalledWith({ queryKey: history })
  })

  it('can save moved text and appearance, and retains the draft when the request fails', async () => {
    const { result } = show()
    const bbox = { ...block.bbox, x: 25 }
    const put = spyApi('PUT')
      .mockImplementationOnce(() => apiFailed(409, 'run_finished'))
      .mockImplementation(() => apiOk({ ...block, bbox }))
    act(() => result.current.choose(block))
    act(() =>
      result.current.change({
        bbox,
        background_enabled: false,
        background_color: '#123456',
        background_opacity: 0.4,
        text_opacity: 0.8,
        font_size: 18.5,
      }),
    )
    await act(() => result.current.save())
    expect(result.current).toMatchObject({ dirty: true, canUndo: true, error: expect.any(Error), draft: { values: { bbox } } })
    await act(() => result.current.save())
    expect(put).toHaveBeenLastCalledWith(
      path,
      expect.objectContaining({
        body: {
          translated_text: block.translated_text,
          bbox,
          background_enabled: false,
          background_color: '#123456',
          background_opacity: 0.4,
          text_opacity: 0.8,
          font_size: 18.5,
          show_original: false,
        },
      }),
    )
    expect(result.current).toMatchObject({ dirty: false, error: null })
  })

  it('creates a new box on Save and can then stage and save its removal', async () => {
    const { result } = show()
    const added = makeBlock(4, 3, { added: true, translated_text: 'New caption', edited: true })
    const create = spyApi('POST').mockImplementation(() => apiOk(added))
    const remove = spyApi('DELETE').mockImplementation(() => apiOk(added))
    act(() => result.current.add(size))
    await act(() => result.current.save())
    expect(create).not.toHaveBeenCalled()
    act(() => result.current.change({ translated_text: 'New caption' }))
    await act(() => result.current.save())
    expect(create).toHaveBeenCalledWith(
      pagePath,
      expect.objectContaining({
        body: expect.objectContaining({ translated_text: 'New caption', background_enabled: true }),
      }),
    )
    act(() => result.current.remove())
    expect(result.current.draft?.remove).toBe(true)
    act(() => result.current.undo())
    expect(result.current.draft?.remove).toBeUndefined()
    act(() => result.current.redo())
    expect(result.current.draft?.remove).toBe(true)
    expect(remove).not.toHaveBeenCalled()
    await act(() => result.current.save())
    expect(remove).toHaveBeenCalledWith(path, { params: { path: { run_id: run.id, page: 4, block_id: added.id } } })
    expect(result.current.draft).toBeNull()
    expect(result.current.previews?.[4][added.id]).toBeNull()
  })

  it('stages restoring the machine translation and keeps the appearance overrides', async () => {
    const restored = { ...block, background_enabled: false, font_size: 15 }
    const put = spyApi('PUT').mockImplementation(() => apiOk(restored))
    const { result } = show()
    act(() =>
      result.current.choose({
        ...restored,
        edited: true,
        translated_text: 'Edit',
        original_translated_text: block.translated_text,
        show_original: true,
      }),
    )
    act(() => result.current.restore())
    expect(result.current.draft?.values).toMatchObject({ translated_text: block.translated_text, show_original: false })
    expect(put).not.toHaveBeenCalled()
    await act(() => result.current.save())
    expect(put).toHaveBeenCalledWith(
      path,
      expect.objectContaining({ body: expect.objectContaining({ background_enabled: false, font_size: 15, show_original: false }) }),
    )
  })

  it('restores legacy machine text that the edit endpoint cannot accept', async () => {
    const remove = spyApi('DELETE').mockImplementation(() => apiOk({ ...block, translated_text: '' }))
    const { result } = show()
    act(() => result.current.choose({ ...block, edited: true, original_translated_text: '' }))
    act(() => result.current.restore())
    expect(result.current.draft?.reset).toBe(true)
    await act(() => result.current.save())
    expect(remove).toHaveBeenCalledWith(path, expect.anything())
  })

  it('ignores changes and saves during rendering, then loads the pages for a new run', async () => {
    const put = spyApi('PUT')
    const { result, rerender } = show({ run: runningRun({ id: run.id, rendering: true }) })
    act(() => result.current.choose(block))
    act(() => result.current.change({ translated_text: 'Ignored' }))
    act(() => result.current.beginResize())
    act(() => result.current.endResize())
    expect(result.current.draft?.values.translated_text).toBe(block.translated_text)
    await act(() => result.current.save())
    expect(put).not.toHaveBeenCalled()
    rerender({ ...options, run: completedRun({ id: 'other' }) })
    expect(result.current.draft).toBeNull()
    expect(useTextEdits.getState().runId).toBe('other')
  })

  it('finishes saving for the correct run if the viewer changes run mid-request', async () => {
    const { result, rerender } = show()
    let finish!: (value: unknown) => void
    const put = spyApi('PUT').mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve
        }),
    )
    act(() => result.current.choose(block))
    act(() => result.current.change({ translated_text: 'In flight' }))
    act(() => {
      void result.current.save()
    })
    expect(result.current.saving).toBe(true)
    await act(() => result.current.save())
    expect(put).toHaveBeenCalledTimes(1)
    rerender({ ...options, run: completedRun({ id: 'different' }) })
    await act(async () => finish(await apiOk({ ...block, translated_text: 'In flight' })))
    expect(editedPages.get(run.id)).toEqual([4])
    expect(useTextEdits.getState().pendingPages).toEqual([])
  })

  it('settles the pages after a finished update', () => {
    renderingPages.set(run.id, [4])
    show()
    expect(renderingPages.get(run.id)).toEqual([])
  })
})

it('restores a passage with no machine text override to its saved text', () => {
  const { result } = show()
  act(() => result.current.choose(block))
  act(() => result.current.change({ translated_text: 'New text' }))
  act(() => result.current.restore())
  expect(result.current.draft?.values.translated_text).toBe(block.translated_text)
  expect(result.current.dirty).toBe(false)
})

it('does not cache a partial page after navigation evicts its blocks during a save', async () => {
  const { result, queryClient, unmount } = show()
  const previous = queryKeys.pageBlocks(run.id, 4)
  const edited = { ...block, edited: true, translated_text: 'Corrected text' }
  let finish!: (value: unknown) => void
  spyApi('PUT').mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  act(() => result.current.choose(block))
  act(() => result.current.change({ translated_text: edited.translated_text }))
  act(() => {
    void result.current.save()
  })
  unmount()
  queryClient.removeQueries({ queryKey: previous })
  await act(async () => finish(await apiOk(edited)))
  expect(useTextEdits.getState().pendingPages).toEqual([4])
  expect(queryClient.getQueryData(previous)).toBeUndefined()
})
