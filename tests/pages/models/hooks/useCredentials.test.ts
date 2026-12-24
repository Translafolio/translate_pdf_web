import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useDeleteCredential, useSaveCredential } from '@/pages/models/hooks/useCredentials'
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
