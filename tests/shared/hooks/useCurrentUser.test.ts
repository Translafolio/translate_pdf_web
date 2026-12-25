import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper, apiOk } from '@support/queryWrapper'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useCurrentUser } from '@/shared/hooks/useCurrentUser'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useCurrentUser', () => {
  it('reads the signed-in account', async () => {
    spy('GET', apiOk({ id: 'u1', username: 'ana' }))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useCurrentUser(), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual({ id: 'u1', username: 'ana' }))
  })
})
