import { act, renderHook, waitFor } from '@testing-library/react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as pdfjs from '@/shared/utils/pdf/pdfjs'
import { usePdfDocument } from '@/shared/hooks/usePdfDocument'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('usePdfDocument', () => {
  type Task = {
    promise: Promise<PDFDocumentProxy>
    destroy: ReturnType<typeof vi.fn>
    onProgress?: (p: { loaded: number; total?: number }) => void
  }
  const taskOf = (promise: Promise<unknown>): Task => ({
    promise: promise as Promise<PDFDocumentProxy>,
    destroy: vi.fn().mockResolvedValue(undefined),
  })
  const open = (task: Task | Error) =>
    vi
      .spyOn(pdfjs, 'openApiPdf')
      .mockImplementation(() => (task instanceof Error ? Promise.reject(task) : Promise.resolve(task as never)))

  beforeEach(() => vi.restoreAllMocks())

  it('reads local uploads without sending a server request and reports page count', async () => {
    const task = taskOf(Promise.resolve({ numPages: 8 }))
    const getDocument = vi.fn(() => task)
    vi.spyOn(pdfjs, 'pdfJs').mockResolvedValue({ getDocument } as unknown as Awaited<ReturnType<typeof pdfjs.pdfJs>>)
    const file = new File(['abc'], 'upload.pdf', { type: 'application/pdf' })
    const count = vi.fn()
    const { unmount } = renderHook(() => usePdfDocument(file, '', count))
    await waitFor(() => expect(count).toHaveBeenCalledWith(8))
    expect(getDocument).toHaveBeenCalledWith({ data: await file.arrayBuffer() })
    unmount()
    expect(task.destroy).toHaveBeenCalled()
  })

  it('does nothing without a path', () => {
    const spyOpen = open(taskOf(Promise.resolve({})))
    const { result } = renderHook(() => usePdfDocument(null))
    expect(result.current).toEqual({ document: null, error: null, isLoading: false, download: null })
    expect(spyOpen).not.toHaveBeenCalled()
  })

  it('opens the PDF, then closes it when it is no longer wanted', async () => {
    const document = { numPages: 3 }
    const task = taskOf(Promise.resolve(document))
    open(task)
    const { result, unmount } = renderHook(() => usePdfDocument('/files/f1/content'))
    expect(result.current.isLoading).toBe(true)
    expect(result.current.download).toEqual({ loaded: 0, total: null })
    await waitFor(() => expect(result.current.document).toBe(document))
    expect(result.current).toMatchObject({ error: null, isLoading: false, download: null })
    unmount()
    expect(task.destroy).toHaveBeenCalled()
  })

  it('never exposes a destroyed PDF when reopening the same translation', async () => {
    const first = taskOf(Promise.resolve({ numPages: 3 }))
    const fresh = { numPages: 4 }
    open(first)
      .mockResolvedValueOnce(first as never)
      .mockResolvedValueOnce(taskOf(Promise.resolve(fresh)) as never)
    const { result, rerender } = renderHook((visible: boolean) => usePdfDocument(visible ? '/result' : null), {
      initialProps: true,
    })
    await waitFor(() => expect(result.current.document?.numPages).toBe(3))
    act(() => first.onProgress?.({ loaded: 40, total: 100 }))
    rerender(false)
    expect(first.destroy).toHaveBeenCalledOnce()
    rerender(true)
    expect(result.current.document).toBeNull()
    expect(result.current.download?.loaded).toBe(0)
    await waitFor(() => expect(result.current.document).toBe(fresh))
  })

  it('reports whole percents of the download, and ignores the rest', async () => {
    const task = taskOf(new Promise(() => undefined))
    open(task)
    const { result } = renderHook(() => usePdfDocument('/p'))
    await waitFor(() => expect(task.onProgress).toBeDefined())
    act(() => task.onProgress!({ loaded: 10, total: 100 }))
    expect(result.current.download).toEqual({ loaded: 10, total: 100 })
    act(() => task.onProgress!({ loaded: 10.4, total: 100 }))
    expect(result.current.download?.loaded).toBe(10)
    act(() => task.onProgress!({ loaded: 50 }))
    expect(result.current.download).toEqual({ loaded: 50, total: null })
    act(() => task.onProgress!({ loaded: 60 }))
    expect(result.current.download?.loaded).toBe(50)
  })

  it('opens the same path again for a new version', async () => {
    const first = taskOf(Promise.resolve({ v: 1 }))
    const second = taskOf(Promise.resolve({ v: 2 }))
    const spyOpen = vi
      .spyOn(pdfjs, 'openApiPdf')
      .mockResolvedValueOnce(first as never)
      .mockResolvedValueOnce(second as never)
    const { result, rerender } = renderHook(({ version }) => usePdfDocument('/p', version), {
      initialProps: { version: 'a' },
    })
    await waitFor(() => expect(result.current.document).toEqual({ v: 1 }))
    rerender({ version: 'b' })
    expect(result.current.isLoading).toBe(true)
    await waitFor(() => expect(result.current.document).toEqual({ v: 2 }))
    expect(spyOpen).toHaveBeenCalledTimes(2)
    expect(spyOpen.mock.calls).toEqual([
      ['/p', 'a'],
      ['/p', 'b'],
    ])
    expect(first.destroy).toHaveBeenCalled()
  })

  it('keeps why a PDF could not be opened', async () => {
    const failure = new Error('bad pdf')
    open(failure)
    const { result } = renderHook(() => usePdfDocument('/p'))
    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.document).toBeNull()
  })

  it('closes a task that arrives after the path was left, and shows no late error', async () => {
    let arrive!: (task: Task) => void
    const task = taskOf(Promise.resolve({}))
    vi.spyOn(pdfjs, 'openApiPdf').mockReturnValue(
      new Promise((resolve) => {
        arrive = resolve as never
      }),
    )
    const { unmount } = renderHook(() => usePdfDocument('/p'))
    unmount()
    arrive(task)
    await waitFor(() => expect(task.destroy).toHaveBeenCalled())

    let rejectOpen!: (error: Error) => void
    vi.spyOn(pdfjs, 'openApiPdf').mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectOpen = reject
      }),
    )
    const second = renderHook(() => usePdfDocument('/q'))
    second.unmount()
    rejectOpen(new Error('late'))
    await act(() => Promise.resolve())
  })

  it('ignores progress and the document that arrive after the close', async () => {
    let finish!: (document: unknown) => void
    const task = taskOf(
      new Promise((resolve) => {
        finish = resolve
      }),
    )
    open(task)
    const { result, unmount } = renderHook(() => usePdfDocument('/p'))
    await waitFor(() => expect(task.onProgress).toBeDefined())
    unmount()
    act(() => task.onProgress!({ loaded: 5, total: 10 }))
    finish({})
    await act(() => Promise.resolve())
    expect(result.current.document).toBeNull()
  })
})
