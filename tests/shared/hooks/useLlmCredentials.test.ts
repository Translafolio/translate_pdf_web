import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper, apiOk } from '@support/queryWrapper'
import type { LlmCredential } from '@/shared/models/api'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useLlmCredentials } from '@/shared/hooks/useLlmCredentials'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useLlmCredentials', () => {
  it('lists the credentials by name', async () => {
    const credentials = [{ name: 'b' }, { name: 'a' }] as LlmCredential[]
    spy('GET', apiOk(credentials))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useLlmCredentials(), { wrapper })
    await waitFor(() => expect(result.current.data?.map((c) => c.name)).toEqual(['a', 'b']))
  })
})
