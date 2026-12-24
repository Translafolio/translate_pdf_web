import { renderHook, waitFor } from '@testing-library/react'
import type { UseQueryResult } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { makeFile } from '@support/factories'
import { createQueryWrapper } from '@support/queryWrapper'
import type { Folder, PdfFile, Problem } from '@/shared/models/api'
import { FOLDER_NAME_MAX_LENGTH } from '@/shared/models/folders'
import { ApiError } from '@/shared/utils/api/ApiError'
import * as folderApi from '@/shared/utils/api/folders'
import * as currentUser from '@/shared/hooks/useCurrentUser'
import * as files from '@/shared/hooks/useFiles'
import { useImportLocalFolders } from '@/shared/hooks/useImportLocalFolders'

const KEY = 'translafolio.folders.user-1'

const folder = (id: string, name: string) => ({ id, name, file_count: 0 }) as Folder

const taken = new ApiError(409, { code: 'folder_name_taken', status: 409, title: 'x' } as Problem, null)

const library = (value: unknown) => localStorage.setItem(KEY, JSON.stringify(value))

let existing: Folder[]

let list: PdfFile[]

// Spies are made for each test: restoreMocks takes them off after it.
let create: MockInstance<typeof folderApi.createFolder>

let move: MockInstance<typeof folderApi.moveFile>

let listFolders: MockInstance<typeof folderApi.listFolders>

const run = async (userId: string | null = 'user-1') => {
  vi.spyOn(currentUser, 'useCurrentUser').mockReturnValue({ data: userId ? { id: userId } : undefined } as UseQueryResult<never>)
  const { queryClient, wrapper } = createQueryWrapper()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined)
  renderHook(() => useImportLocalFolders(), { wrapper })
  return { queryClient, invalidate }
}

const settled = (queryClient: { isFetching: () => number }) => waitFor(() => expect(queryClient.isFetching()).toBe(0))

beforeEach(() => {
  localStorage.clear()
  existing = []
  list = []
  create = vi.spyOn(folderApi, 'createFolder')
  move = vi.spyOn(folderApi, 'moveFile')
  listFolders = vi.spyOn(folderApi, 'listFolders')
  listFolders.mockImplementation(async () => existing)
  vi.spyOn(files, 'listAllFiles').mockImplementation(async () => list)
  create.mockImplementation(async (name) => folder(`new-${name}`, name))
  move.mockResolvedValue(makeFile())
})

afterEach(() => {
  Reflect.deleteProperty(navigator, 'locks')
})

describe('useImportLocalFolders', () => {
  it('waits for the signed-in user', async () => {
    library({ folders: [], assignments: {} })
    const { queryClient } = await run(null)
    await settled(queryClient)
    expect(listFolders).not.toHaveBeenCalled()
  })

  it('does nothing when this browser has no folders left', async () => {
    const { queryClient, invalidate } = await run()
    await settled(queryClient)
    expect(listFolders).not.toHaveBeenCalled()
    expect(invalidate).not.toHaveBeenCalled()
  })

  it('does nothing when storage cannot be read', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { queryClient } = await run()
    await settled(queryClient)
    expect(listFolders).not.toHaveBeenCalled()
  })

  it('moves each folder and its documents into the account, then forgets them', async () => {
    existing = [folder('f-a', 'a')]
    list = [makeFile({ id: 'one' }), makeFile({ id: 'two', folder_id: 'f-a' }), makeFile({ id: 'three' })]
    library({
      folders: [{ id: 'a', name: ' A\u0001 ' }, { id: 'b', name: 'Beta' }, { id: 'c', name: 'Empty' }, { id: 'bad' }, null, { id: 'd', name: '  ' }],
      assignments: { one: 'a', two: 'a', three: 'b', gone: 'c-never', fourth: 'b' },
    })
    const { queryClient, invalidate } = await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    await settled(queryClient)
    expect(create.mock.calls.map(([name]) => name)).toEqual(['Beta', 'Empty'])
    expect(move.mock.calls.map(([file, to]) => [file, to])).toEqual([
      ['one', 'f-a'],
      ['three', 'new-Beta'],
    ])
    expect(invalidate).toHaveBeenCalledTimes(2)
  })

  it('goes on when a document was deleted meanwhile, and fails on any other error', async () => {
    list = [makeFile({ id: 'one' })]
    library({ folders: [{ id: 'a', name: 'A' }], assignments: { one: 'a' } })
    move.mockRejectedValueOnce(new ApiError(404, null, null))
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())

    library({ folders: [{ id: 'a', name: 'A' }], assignments: { one: 'a' } })
    move.mockRejectedValueOnce(new ApiError(500, null, null))
    const { queryClient } = await run()
    await settled(queryClient)
    expect(localStorage.getItem(KEY)).not.toBeNull()
  })

  it('uses the folder another device made first, matching names without case', async () => {
    library({ folders: [{ id: 'a', name: 'Books' }], assignments: {} })
    create.mockRejectedValueOnce(taken)
    listFolders.mockResolvedValueOnce([]).mockResolvedValueOnce([folder('f-1', 'books')])
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    expect(create).toHaveBeenCalledTimes(1)
  })

  it('keeps what is left when the taken folder cannot be found, or creating fails otherwise', async () => {
    library({ folders: [{ id: 'a', name: 'Books' }], assignments: {} })
    create.mockRejectedValueOnce(taken)
    const first = await run()
    await settled(first.queryClient)
    expect(localStorage.getItem(KEY)).not.toBeNull()

    create.mockRejectedValueOnce(new ApiError(500, null, null))
    const second = await run()
    await settled(second.queryClient)
    expect(localStorage.getItem(KEY)).not.toBeNull()
  })

  it('tells accents apart', async () => {
    existing = [folder('f-1', 'Libros')]
    library({ folders: [{ id: 'a', name: 'Líbros' }], assignments: {} })
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    expect(create).toHaveBeenCalledWith('Líbros', expect.anything())
  })

  it('cuts long names to what the API accepts', async () => {
    library({ folders: [{ id: 'a', name: `${'x'.repeat(FOLDER_NAME_MAX_LENGTH - 1)}😀😀 ` }], assignments: {} })
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    expect(Array.from(create.mock.calls[0][0])).toHaveLength(FOLDER_NAME_MAX_LENGTH)
  })

  it('stops when another tab finished the import meanwhile', async () => {
    list = [makeFile({ id: 'one' })]
    library({ folders: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], assignments: { one: 'a' } })
    move.mockImplementationOnce(async () => {
      localStorage.removeItem(KEY)
      return makeFile()
    })
    const { queryClient } = await run()
    await settled(queryClient)
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(create).toHaveBeenCalledTimes(1)
  })

  it('treats a damaged library as empty', async () => {
    localStorage.setItem(KEY, '{not json')
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    localStorage.setItem(KEY, '{}')
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    expect(create).not.toHaveBeenCalled()
  })

  it('takes a lock so only one tab imports, when the browser has locks', async () => {
    const request = vi.fn((_name: string, _options: unknown, work: () => Promise<void>) => work())
    Object.defineProperty(navigator, 'locks', { value: { request }, configurable: true })
    library({ folders: [], assignments: {} })
    await run()
    await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
    expect(request).toHaveBeenCalledWith(KEY, expect.objectContaining({ signal: expect.any(AbortSignal) }), expect.any(Function))
  })
})
