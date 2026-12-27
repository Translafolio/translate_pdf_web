import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useCredentialModels } from '@/shared/hooks/useCredentialModels'
import { makeCredential } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

describe('useCredentialModels', () => {
  it('loads the chosen server only and shares results across rows for that credential', async () => {
    const post = spyApi('POST').mockReturnValueOnce(apiOk({ connected: true, models: ['a:7b'] }))
      .mockReturnValue(apiOk({ connected: false, models: [] }))
    const { wrapper, queryClient } = createQueryWrapper()
    queryClient.setQueryDefaults(['credential-models'], { gcTime: Infinity })
    const first = makeCredential({ provider: 'ollama', base_url: 'http://localhost:11434', verify_tls: false })
    const { result, rerender } = renderHook((id: string) => useCredentialModels(id ? { ...first, id } : null), { wrapper, initialProps: '' })
    expect(post).not.toHaveBeenCalled()
    rerender('a')
    await waitFor(() => expect(result.current.data).toEqual(['a:7b']))
    expect(post.mock.calls[0][1]).toMatchObject({
      params: { query: { credential_id: 'a' } },
      body: { provider: 'ollama', base_url: first.base_url, verify_tls: false, api_key: null },
    })
    rerender('b')
    await waitFor(() => expect(result.current.data).toBeNull())
    rerender('a')
    expect(result.current.data).toEqual(['a:7b'])
    expect(post).toHaveBeenCalledTimes(2)
  })
})
