import { renderHook, waitFor } from '@testing-library/react'
import type { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import type { PdfFile } from '@/shared/models/api'
import { apiClient } from '@/shared/utils/api/apiClient'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import {
  useAllFiles,
  useFile,
  useFileNames,
  useFilePages,
  useStorageUsage,
  listAllFiles,
} from '@/shared/hooks/useFiles'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('files', () => {
  const page = (items: PdfFile[], next: string | null = null) => ({ items, next_cursor: next })

  it('lists the pages of files that match the filters, with a clean query', async () => {
    const get = spy('GET', apiOk(page([makeFile()], 'c2')))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(
      () => useFilePages({ q: ' book ', status: ['running', 'completed'], folder: 'unsorted' }, 10),
      { wrapper },
    )
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(1))
    expect(get.mock.calls[0][1]).toMatchObject({
      params: { query: { q: 'book', status: ['completed', 'running'], unsorted: true, limit: 10 } },
    })
    expect(result.current.hasNextPage).toBe(true)
  })

  it('filters by a folder, and by nothing', async () => {
    const get = spy('GET', apiOk(page([])))
    const { wrapper } = createQueryWrapper()
    renderHook(() => useFilePages({ folder: 'f1', q: '  ', status: [] }), { wrapper })
    renderHook(() => useFilePages(undefined, 50, false), { wrapper })
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1))
    expect(get.mock.calls[0][1]).toMatchObject({ params: { query: { folder_id: 'f1', limit: 50 } } })
  })

  describe('refreshing while a file is translating', () => {
    const intervalOf = (queryClient: QueryClient, key: readonly unknown[]) => {
      const { refetchInterval } = queryClient.getQueryCache().find({ queryKey: key })!.options as unknown as {
        refetchInterval: (query: unknown) => unknown
      }
      return (data: unknown) => refetchInterval({ state: { data } })
    }
    const running = makeFile({ latest_run: makeRun({ status: 'running' }) })
    const done = makeFile({ latest_run: makeRun({ status: 'completed' }) })

    it('refreshes the pages every 10 seconds only while a latest run is not settled', async () => {
      spy('GET', apiOk(page([done])))
      const { queryClient, wrapper } = createQueryWrapper()
      const { result } = renderHook(() => useFilePages(), { wrapper })
      await waitFor(() => expect(result.current.data).toBeDefined())
      const interval = intervalOf(queryClient, queryKeys.filePages({}, 50))
      expect(interval({ pages: [page([running])] })).toBe(10_000)
      expect(interval({ pages: [page([done, makeFile()])] })).toBe(false)
      expect(interval(undefined)).toBe(false)
    })

    it('does the same for the whole list', async () => {
      spy('GET', apiOk(page([done])))
      const { queryClient, wrapper } = createQueryWrapper()
      const { result } = renderHook(() => useAllFiles(), { wrapper })
      await waitFor(() => expect(result.current.data).toBeDefined())
      const interval = intervalOf(queryClient, queryKeys.allFiles)
      expect(interval([running])).toBe(10_000)
      expect(interval([done])).toBe(false)
      expect(interval(undefined)).toBe(false)
    })
  })

  it('reads every page of files', async () => {
    const get = spyApi('GET')
      .mockReturnValueOnce(apiOk(page([makeFile({ id: 'a' })], 'c2')))
      .mockReturnValueOnce(apiOk(page([makeFile({ id: 'b' })])))
    const files = await listAllFiles(new AbortController().signal)
    expect(files.map((f) => f.id)).toEqual(['a', 'b'])
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('searches every page and keeps each backend search in its own cache entry', async () => {
    const alpha = makeFile({ id: 'alpha', name: 'alpha.pdf' })
    const beta = makeFile({ id: 'beta', name: 'alpha notes.pdf' })
    const get = spyApi('GET')
      .mockReturnValueOnce(apiOk(page([alpha], 'cursor-2')))
      .mockReturnValueOnce(apiOk(page([beta])))
    const { queryClient, wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useAllFiles({ q: ' alpha ' }), { wrapper })
    await waitFor(() => expect(result.current.data?.map((file) => file.id)).toEqual(['alpha', 'beta']))
    expect(get).toHaveBeenNthCalledWith(1, '/files', {
      params: { query: { q: 'alpha', limit: 200, cursor: undefined } },
      signal: expect.any(AbortSignal),
    })
    expect(get).toHaveBeenNthCalledWith(2, '/files', {
      params: { query: { q: 'alpha', limit: 200, cursor: 'cursor-2' } },
      signal: expect.any(AbortSignal),
    })
    expect(queryClient.getQueryData(queryKeys.searchedFiles({ q: 'alpha' }))).toEqual([alpha, beta])
    expect(queryClient.getQueryData(queryKeys.allFiles)).toBeUndefined()
  })

  it('reads one file, and the storage usage', async () => {
    spy('GET', apiOk(makeFile()))
    const { wrapper } = createQueryWrapper()
    const one = renderHook(() => useFile('file-1'), { wrapper })
    const usage = renderHook(() => useStorageUsage(), { wrapper })
    await waitFor(() => expect(one.result.current.data?.id).toBe('file-1'))
    await waitFor(() => expect(usage.result.current.data).toBeDefined())
  })

  it('names files, once each, and leaves out those that cannot be read', async () => {
    const get = spyApi('GET').mockImplementation((_path, init) =>
      init.params.path.file_id === 'gone'
        ? apiFailed(404, 'not_found')
        : apiOk(makeFile({ id: init.params.path.file_id, name: `${init.params.path.file_id}.pdf` })),
    )
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFileNames(['a', 'a', 'gone']), { wrapper })
    await waitFor(() => expect(result.current.get('a')).toBe('a.pdf'))
    expect(result.current.has('gone')).toBe(false)
    expect(get).toHaveBeenCalledTimes(2)
  })
})
