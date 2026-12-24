import { QueryClient, type InfiniteData } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import type { FilePage, PdfFile } from '@/shared/models/api'
import { updateCachedFiles } from '@/shared/utils/api/fileCache'
import { queryKeys, type FileQuery } from '@/shared/utils/api/queryKeys'

const file = (id: string, folderId: string | null = null) => ({ id, name: `${id}.pdf`, folder_id: folderId }) as PdfFile
const list = (...items: PdfFile[]): InfiniteData<FilePage> => ({
  pages: [{ items, next_cursor: null } as unknown as FilePage],
  pageParams: [null],
})

const moveToFolder = (id: string, folderId: string | null) => (candidate: PdfFile) =>
  candidate.id === id ? { ...candidate, folder_id: folderId } : candidate

let queryClient: QueryClient
beforeEach(() => {
  queryClient = new QueryClient()
})

const items = (query: FileQuery) =>
  queryClient.getQueryData<InfiniteData<FilePage>>(queryKeys.filePages(query, 20))?.pages[0].items.map((f) => f.id)

describe('updateCachedFiles', () => {
  it('changes the file in every list, the picker list and the details', () => {
    queryClient.setQueryData(queryKeys.filePages({}, 20), list(file('a'), file('b')))
    queryClient.setQueryData(queryKeys.allFiles, [file('a'), file('b')])
    queryClient.setQueryData(queryKeys.file('a'), file('a'))

    updateCachedFiles(queryClient, (candidate) => ({ ...candidate, name: candidate.id === 'a' ? 'new.pdf' : candidate.name }))

    expect(queryClient.getQueryData<InfiniteData<FilePage>>(queryKeys.filePages({}, 20))?.pages[0].items[0].name).toBe('new.pdf')
    expect(queryClient.getQueryData<PdfFile[]>(queryKeys.allFiles)?.[0].name).toBe('new.pdf')
    expect(queryClient.getQueryData<PdfFile>(queryKeys.file('a'))?.name).toBe('new.pdf')
  })

  it('removes a file from the list of a folder it left', () => {
    queryClient.setQueryData(queryKeys.filePages({ folder_id: 'f1' }, 20), list(file('a', 'f1'), file('b', 'f1')))
    updateCachedFiles(queryClient, moveToFolder('a', 'f2'))
    expect(items({ folder_id: 'f1' })).toEqual(['b'])
  })

  it('removes a file from the unsorted list once it has a folder, and keeps the others', () => {
    queryClient.setQueryData(queryKeys.filePages({ unsorted: true }, 20), list(file('a'), file('b')))
    updateCachedFiles(queryClient, moveToFolder('a', 'f1'))
    expect(items({ unsorted: true })).toEqual(['b'])
  })

  it('keeps every file of a list that has no folder filter', () => {
    queryClient.setQueryData(queryKeys.filePages({ q: 'x' }, 20), list(file('a', 'f1'), file('b')))
    updateCachedFiles(queryClient, moveToFolder('a', null))
    expect(items({ q: 'x' })).toEqual(['a', 'b'])
  })

  it('skips a list that has no data yet, and caches that are empty', () => {
    queryClient.getQueryCache().build(queryClient, { queryKey: queryKeys.filePages({}, 20) })
    updateCachedFiles(queryClient, (candidate) => candidate)
    expect(items({})).toBeUndefined()
    expect(queryClient.getQueryData(queryKeys.allFiles)).toBeUndefined()
  })
})
