import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper, apiFailed, apiOk } from '@support/queryWrapper'
import { useSession } from '@/shared/stores/useSession'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useSignOut } from '@/shared/hooks/useSignOut'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useSignOut', () => {
  const start = () => useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })

  it('ends the session and empties the cache', async () => {
    start()
    spy('DELETE', apiOk(undefined))
    const { queryClient, wrapper } = createQueryWrapper()
    queryClient.setQueryData(['x'], 1)
    const { result } = renderHook(() => useSignOut(), { wrapper })
    await act(() => result.current.mutateAsync())
    expect(useSession.getState()).toMatchObject({ session: null, endReason: 'signed_out' })
    expect(queryClient.getQueryData(['x'])).toBeUndefined()
  })

  it('counts a session the server already ended as signed out', async () => {
    start()
    spy('DELETE', apiFailed(401, 'unauthenticated'))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useSignOut(), { wrapper })
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(useSession.getState().endReason).toBe('signed_out')
  })

  it('says when the server could not be reached', async () => {
    start()
    spy('DELETE', apiFailed(503))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useSignOut(), { wrapper })
    await act(() => result.current.mutateAsync().catch(() => undefined))
    expect(useSession.getState().endReason).toBe('sign_out_failed')
  })
})
