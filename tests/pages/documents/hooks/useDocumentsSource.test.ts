import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { createQueryWrapper, type ApiInit } from '@support/queryWrapper'
import { useDocumentsSource } from '@/pages/documents/hooks/useDocumentsSource'

const page = (names: string[], next: string | null = null) => ({
  items: names.map((name) => makeFile({ id: `file-${name}`, name: `${name}.pdf` })),
  next_cursor: next,
})

describe('useDocumentsSource', () => {
  it('lists the documents, a page at a time', async () => {
    mockGet({ '/files': (init: ApiInit) => (init.params.query.cursor ? page(['gamma']) : page(['alpha'], 'next')) })
    const { result } = renderHook(() => useDocumentsSource({}, true), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.isPending).toBe(true)
    await waitFor(() => expect(result.current.files.map((file) => file.name)).toEqual(['alpha.pdf']))
    expect(result.current.hasMore).toBe(true)
    act(() => result.current.loadMore())
    await waitFor(() => expect(result.current.files.map((file) => file.name)).toEqual(['alpha.pdf', 'gamma.pdf']))
    expect(result.current.hasMore).toBe(false)
    expect(result.current.isFetchingMore).toBe(false)
  })

  it('asks for what the search says, turning a status into the states of the latest run', async () => {
    const get = mockGet({ '/files': page([]) })
    renderHook(() => useDocumentsSource({ q: 'alp', status: 'running', folder: 'f1' }, true), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith('/files', expect.objectContaining({ params: { query: expect.objectContaining({ q: 'alp', status: ['queued', 'running'], folder_id: 'f1' }) } })),
    )
  })

  it('asks for nothing while it is not enabled', async () => {
    const get = mockGet({ '/files': page(['alpha']) })
    const { result } = renderHook(() => useDocumentsSource({}, false), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.files).toEqual([])
    expect(get.mock.calls.filter(([path]) => path === '/files')).toHaveLength(0)
  })

  it('keeps the error, and reads again when asked', async () => {
    mockGet({ '/files': new Failure(500) })
    const { result } = renderHook(() => useDocumentsSource({}, true), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.error).not.toBeNull())
    mockGet({ '/files': page(['alpha']) })
    act(() => result.current.refetch())
    await waitFor(() => expect(result.current.files).toHaveLength(1))
  })
})
