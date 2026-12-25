import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBlockEditor } from '@/pages/document/hooks/useBlockEditor'
import { useTextEdits } from '@/pages/document/stores/useTextEdits'
import type { TextBlock } from '@/shared/models/api'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { editedPages } from '@/shared/utils/storage/editedPages'
import { makeBlock } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const EDIT = '/runs/{run_id}/pages/{page}/blocks/{block_id}/edit'
const path = { params: { path: { run_id: 'run-1', page: 1, block_id: 'b1-1' } } }
const saved = (text: string): TextBlock => makeBlock(1, 1, { translated_text: text, edited: true })
const sleep = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

const setup = (block = makeBlock(1, 1)) => {
  const { wrapper, queryClient } = createQueryWrapper()
  queryClient.setQueryDefaults(queryKeys.pageBlocks('run-1', 1), { gcTime: Number.POSITIVE_INFINITY })
  queryClient.setQueryData(queryKeys.pageBlocks('run-1', 1), [block, makeBlock(1, 2)])
  const hook = renderHook(() => useBlockEditor('run-1', block), { wrapper })
  return { ...hook, queryClient }
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  localStorage.clear()
  useTextEdits.setState({ runId: 'run-1', saves: {}, retries: {}, pendingPages: [], touched: false })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('useBlockEditor', () => {
  it('starts from the block', () => {
    const { result } = setup(makeBlock(1, 1, { edited: true }))
    expect(result.current).toMatchObject({ text: 'text 1.1', edited: true, empty: false })
  })

  it('saves after a pause in typing, and marks the block and its page edited', async () => {
    const put = spyApi('PUT').mockImplementation(() => apiOk(saved('mine')))
    const { result, queryClient } = setup()
    act(() => result.current.change('mine'))
    expect(result.current.text).toBe('mine')
    expect(useTextEdits.getState().saves).toEqual({ 'b1-1': 'saving' })
    await sleep(700)
    expect(put).not.toHaveBeenCalled()
    await sleep(200)
    await waitFor(() => expect(put).toHaveBeenCalledWith(EDIT, { ...path, body: { translated_text: 'mine' } }))
    await waitFor(() => expect(result.current.edited).toBe(true))
    expect(useTextEdits.getState().saves).toEqual({})
    expect(useTextEdits.getState().pendingPages).toEqual([1])
    expect(editedPages.get('run-1')).toEqual([1])
    expect(queryClient.getQueryData<TextBlock[]>(queryKeys.pageBlocks('run-1', 1))?.map((block) => block.translated_text)).toEqual(['mine', 'text 1.2'])
  })

  it('restarts the pause with each keystroke, saving only the last text', async () => {
    const put = spyApi('PUT').mockImplementation(() => apiOk(saved('abc')))
    const { result } = setup()
    act(() => result.current.change('a'))
    await sleep(500)
    act(() => result.current.change('abc'))
    await sleep(500)
    expect(put).not.toHaveBeenCalled()
    await sleep(400)
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1))
    expect(put.mock.calls[0][1].body).toEqual({ translated_text: 'abc' })
  })

  it('does not save text that went back to the saved one', async () => {
    const put = spyApi('PUT')
    const { result } = setup()
    act(() => result.current.change('x'))
    act(() => result.current.change('text 1.1'))
    expect(useTextEdits.getState().saves).toEqual({})
    await sleep(900)
    expect(put).not.toHaveBeenCalled()
    expect(useTextEdits.getState().saves).toEqual({})
  })

  it('does not save an empty text, and says it is empty', async () => {
    const put = spyApi('PUT')
    const { result } = setup()
    act(() => result.current.change('   '))
    expect(result.current.empty).toBe(true)
    await sleep(900)
    expect(put).not.toHaveBeenCalled()
    expect(useTextEdits.getState().saves).toEqual({})
  })

  it('saves at once on flush, and only when a save was waiting', async () => {
    const put = spyApi('PUT').mockImplementation(() => apiOk(saved('quick')))
    const { result } = setup()
    act(() => result.current.flush())
    expect(put).not.toHaveBeenCalled()
    act(() => result.current.change('quick'))
    act(() => result.current.flush())
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1))
    act(() => result.current.flush())
    await sleep(900)
    expect(put).toHaveBeenCalledTimes(1)
  })

  it('saves what was typed when it unmounts', async () => {
    const put = spyApi('PUT').mockImplementation(() => apiOk(saved('bye')))
    const { result, unmount } = setup()
    act(() => result.current.change('bye'))
    unmount()
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1))
    expect(put.mock.calls[0][1].body).toEqual({ translated_text: 'bye' })
  })

  it('keeps the text and offers a retry when saving failed', async () => {
    const put = spyApi('PUT').mockReturnValue(apiFailed(500))
    const { result } = setup()
    act(() => result.current.change('precious'))
    await sleep(900)
    await waitFor(() => expect(useTextEdits.getState().saves).toEqual({ 'b1-1': 'failed' }))
    expect(result.current.text).toBe('precious')
    put.mockImplementation(() => apiOk(saved('precious')))
    act(() => useTextEdits.getState().retries['b1-1']())
    await waitFor(() => expect(useTextEdits.getState().saves).toEqual({}))
    expect(put).toHaveBeenCalledTimes(2)
  })

  it('runs saves one after another, clearing the state only for the newest text', async () => {
    const answers: Array<() => void> = []
    const put = spyApi('PUT').mockImplementation(
      (_path, init) =>
        new Promise((resolve) =>
          answers.push(() => resolve({ data: saved((init.body as { translated_text: string }).translated_text), response: new Response(null, { status: 200 }) })),
        ),
    )
    const { result } = setup()
    act(() => result.current.change('A'))
    act(() => result.current.flush())
    await waitFor(() => expect(put).toHaveBeenCalledTimes(1))
    act(() => result.current.change('A'))
    act(() => result.current.flush())
    act(() => result.current.change('Q'))
    await act(async () => answers.shift()?.())
    expect(useTextEdits.getState().saves).toEqual({ 'b1-1': 'saving' })
    await sleep(900)
    await waitFor(() => expect(put).toHaveBeenCalledTimes(2))
    expect(put.mock.calls[1][1].body).toEqual({ translated_text: 'Q' })
    await act(async () => answers.shift()?.())
    await waitFor(() => expect(useTextEdits.getState().saves).toEqual({}))
  })

  it('leaves the cache alone when the page is no longer in it', async () => {
    let answer = () => {}
    const put = spyApi('PUT').mockImplementation(() => new Promise((resolve) => (answer = () => resolve({ data: saved('bye'), response: new Response(null, { status: 200 }) }))))
    const { result, queryClient } = setup()
    act(() => result.current.change('bye'))
    act(() => result.current.flush())
    await waitFor(() => expect(put).toHaveBeenCalled())
    queryClient.removeQueries({ queryKey: queryKeys.pageBlocks('run-1', 1) })
    await act(async () => answer())
    await waitFor(() => expect(useTextEdits.getState().saves).toEqual({}))
    expect(queryClient.getQueryData(queryKeys.pageBlocks('run-1', 1))).toBeUndefined()
  })

  it('reverts an edited block to the machine translation', async () => {
    const del = spyApi('DELETE').mockImplementation(() => apiOk(makeBlock(1, 1)))
    const { result } = setup(makeBlock(1, 1, { translated_text: 'mine', edited: true }))
    act(() => result.current.revert())
    await waitFor(() => expect(del).toHaveBeenCalledWith(EDIT, path))
    await waitFor(() => expect(result.current.text).toBe('text 1.1'))
    expect(result.current.edited).toBe(false)
    expect(useTextEdits.getState().saves).toEqual({})
  })

  it('drops a save that was waiting when it reverts', async () => {
    const put = spyApi('PUT')
    spyApi('DELETE').mockImplementation(() => apiOk(makeBlock(1, 1)))
    const { result } = setup(makeBlock(1, 1, { edited: true }))
    act(() => result.current.change('draft'))
    act(() => result.current.revert())
    await sleep(900)
    expect(put).not.toHaveBeenCalled()
    expect(result.current.text).toBe('text 1.1')
  })

  it('keeps the edit and offers a retry when reverting failed', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiFailed(500))
    const { result } = setup(makeBlock(1, 1, { translated_text: 'mine', edited: true }))
    act(() => result.current.revert())
    await waitFor(() => expect(useTextEdits.getState().saves).toEqual({ 'b1-1': 'failed' }))
    expect(result.current.text).toBe('mine')
    del.mockImplementation(() => apiOk(makeBlock(1, 1)))
    act(() => useTextEdits.getState().retries['b1-1']())
    await waitFor(() => expect(result.current.text).toBe('text 1.1'))
  })
})
