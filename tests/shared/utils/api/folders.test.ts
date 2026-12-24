import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Folder } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { apiClient } from '@/shared/utils/api/apiClient'
import { createFolder, deleteFolder, isNotFound, listFolders, moveFile, renameFolder } from '@/shared/utils/api/folders'
import { makeFile } from '@support/factories'

afterEach(() => vi.restoreAllMocks())

const ok = <T>(data: T) => Promise.resolve({ data, response: new Response(null, { status: 200 }) })
const failed = (status: number) =>
  Promise.resolve({ error: { code: 'not_found', status, title: 'x' }, response: new Response(null, { status }) })

// The client is typed per path, so a spy takes any call shape here.
const spyOn = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('folders', () => {
  const folder = { id: 'f1', name: 'Manga' } as Folder

  it('lists folders', async () => {
    const get = spyOn('GET', ok([folder]))
    const signal = new AbortController().signal
    expect(await listFolders(signal)).toEqual([folder])
    expect(get).toHaveBeenCalledWith('/folders', { signal })
  })

  it('creates a folder', async () => {
    const post = spyOn('POST', ok(folder))
    expect(await createFolder('Manga')).toBe(folder)
    expect(post).toHaveBeenCalledWith('/folders', { body: { name: 'Manga' }, signal: undefined })
  })

  it('renames a folder', async () => {
    const put = spyOn('PUT', ok(folder))
    await renameFolder('f1', 'Comics')
    expect(put).toHaveBeenCalledWith('/folders/{folder_id}', {
      params: { path: { folder_id: 'f1' } },
      body: { name: 'Comics' },
    })
  })

  it('moves a file into a folder, or out of all of them', async () => {
    const put = spyOn('PUT', ok(makeFile()))
    await moveFile('file-1', 'f1')
    await moveFile('file-1', null)
    expect(put.mock.calls.map((call) => (call[1] as { body: unknown }).body)).toEqual([{ folder_id: 'f1' }, { folder_id: null }])
  })
})

describe('deleteFolder', () => {
  it('deletes a folder', async () => {
    const del = spyOn('DELETE', ok(undefined))
    await deleteFolder('f1')
    expect(del).toHaveBeenCalledWith('/folders/{folder_id}', { params: { path: { folder_id: 'f1' } } })
  })

  it('counts a folder that is already gone as deleted', async () => {
    spyOn('DELETE', failed(404))
    await expect(deleteFolder('f1')).resolves.toBeUndefined()
  })

  it('throws any other error', async () => {
    spyOn('DELETE', failed(500))
    await expect(deleteFolder('f1')).rejects.toBeInstanceOf(ApiError)
  })
})

describe('isNotFound', () => {
  it('is true only for an API 404', () => {
    expect(isNotFound(new ApiError(404, null, null))).toBe(true)
    expect(isNotFound(new ApiError(500, null, null))).toBe(false)
    expect(isNotFound(new Error('x'))).toBe(false)
  })
})
