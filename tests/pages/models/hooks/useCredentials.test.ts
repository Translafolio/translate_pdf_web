import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useDeleteCredential, useSaveCredential, useTestConnection } from '@/pages/models/hooks/useCredentials'
import type { LlmCredentialInput } from '@/shared/models/api'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeCredential } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const input: LlmCredentialInput = { name: 'Home', provider: 'openai', base_url: null, verify_tls: true, api_key: 'sk-1' }

describe('useSaveCredential', () => {
  it('creates a credential, and reloads the list', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(makeCredential()))
    const { wrapper, queryClient } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useSaveCredential(), { wrapper })
    await act(() => result.current.mutateAsync({ id: null, input }))
    expect(post).toHaveBeenCalledWith('/llm-credentials', { body: input })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.credentials })
  })

  it('reuses the tested tags under the saved credential id', async () => {
    const saved = makeCredential({ provider: 'ollama', updated_at: 'today' })
    spyApi('POST').mockReturnValue(apiOk(saved))
    const { wrapper, queryClient } = createQueryWrapper()
    queryClient.setQueryDefaults(queryKeys.credentialModels(saved), { gcTime: Infinity })
    const { result } = renderHook(() => useSaveCredential(), { wrapper })
    await act(() => result.current.mutateAsync({ id: null, input: { ...input, provider: 'ollama' }, models: ['a:7b'] }))
    expect(queryClient.getQueryData(queryKeys.credentialModels(saved))).toEqual(['a:7b'])
  })

  it('replaces a credential when it has an id', async () => {
    const put = spyApi('PUT').mockReturnValue(apiOk(makeCredential()))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useSaveCredential(), { wrapper })
    await act(() => result.current.mutateAsync({ id: 'c1', input }))
    expect(put).toHaveBeenCalledWith('/llm-credentials/{credential_id}', { params: { path: { credential_id: 'c1' } }, body: input })
  })

  it('reports a failure', async () => {
    spyApi('POST').mockReturnValue(apiFailed(500))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useSaveCredential(), { wrapper })
    act(() => result.current.mutate({ id: null, input }))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('useTestConnection', () => {
  it.each(['ollama', 'openai'] as const)('refreshes only the saved %s endpoint on retest', async (provider) => {
    const saved = makeCredential({ provider, base_url: 'https://server' })
    const draft = { ...input, provider: saved.provider, base_url: saved.base_url, api_key: null }
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: ['b:8b'] }))
    const { wrapper, queryClient } = createQueryWrapper()
    queryClient.setQueryDefaults(queryKeys.credentialModels(saved), { gcTime: Infinity })
    const { result } = renderHook(() => useTestConnection(saved), { wrapper })
    const key = queryKeys.credentialModels(saved)
    await act(() => result.current.mutateAsync({ id: saved.id, input: { ...draft, base_url: 'https://other' } }))
    expect(queryClient.getQueryData(key)).toBeUndefined()
    await act(() => result.current.mutateAsync({ id: saved.id, input: draft }))
    expect(queryClient.getQueryData(key)).toEqual(['b:8b'])
    post.mockReturnValue(apiOk({ connected: false, models: [] }))
    await act(() => result.current.mutateAsync({ id: saved.id, input: draft }))
    expect(queryClient.getQueryData(key)).toBeNull()
  })

  it.each([null, 'c1'])('checks the draft without saving it (id %s)', async (id) => {
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: [] }))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useTestConnection(null), { wrapper })
    await act(() => result.current.mutateAsync({ id, input }))
    expect(post).toHaveBeenCalledWith('/llm-credentials/test', {
      params: { query: { credential_id: id ?? undefined } },
      body: input,
    })
  })
})

describe('useDeleteCredential', () => {
  it('deletes a credential, and reloads the list', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const { wrapper, queryClient } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useDeleteCredential(), { wrapper })
    await act(() => result.current.mutateAsync(makeCredential({ id: 'c7' })))
    expect(del).toHaveBeenCalledWith('/llm-credentials/{credential_id}', { params: { path: { credential_id: 'c7' } } })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.credentials })
  })

  it('reports a credential that is in use', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(409, 'credential_in_use'))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useDeleteCredential(), { wrapper })
    act(() => result.current.mutate(makeCredential()))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
