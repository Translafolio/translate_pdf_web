import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper, apiFailed, apiOk } from '@support/queryWrapper'
import type { Folder } from '@/shared/models/api'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useFolders } from '@/shared/hooks/useFolders'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useFolders', () => {
  it('gives the folders, and whether they arrived', async () => {
    const folders = [{ id: 'f1', name: 'Manga' }] as Folder[]
    spy('GET', apiOk(folders))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFolders(), { wrapper })
    expect(result.current).toMatchObject({ folders: [], loaded: false })
    await waitFor(() => expect(result.current.loaded).toBe(true))
    expect(result.current).toMatchObject({ folders, error: null })
    act(() => result.current.refetch())
  })

  it('tells why there is no list', async () => {
    spy('GET', apiFailed(500))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useFolders(true), { wrapper })
    await waitFor(() => expect(result.current.error).not.toBeNull())
    expect(result.current.loaded).toBe(false)
  })

  it('does not ask while disabled', () => {
    const get = spy('GET', apiOk([]))
    const { wrapper } = createQueryWrapper()
    renderHook(() => useFolders(false), { wrapper })
    expect(get).not.toHaveBeenCalled()
  })
})
