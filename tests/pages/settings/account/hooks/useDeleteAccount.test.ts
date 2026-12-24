import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDeleteAccount } from '@/pages/settings/account/hooks/useDeleteAccount'
import { useSession } from '@/shared/stores/useSession'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const start = () => useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })

beforeEach(() => start())

describe('useDeleteAccount', () => {
  it('deletes the account with the password, empties the cache and ends the session', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(undefined))
    const { wrapper, queryClient } = createQueryWrapper()
    queryClient.setQueryData(['x'], 1)
    const { result } = renderHook(() => useDeleteAccount(), { wrapper })
    await act(() => result.current.mutateAsync('my-password'))
    expect(post).toHaveBeenCalledWith('/users/me/delete', { body: { password: 'my-password' } })
    expect(queryClient.getQueryData(['x'])).toBeUndefined()
    expect(useSession.getState()).toMatchObject({ session: null, endReason: 'deleted' })
  })

  it('keeps the account, the cache and the session when it failed', async () => {
    spyApi('POST').mockReturnValue(apiFailed(401, 'invalid_login'))
    const { wrapper, queryClient } = createQueryWrapper()
    const clear = vi.spyOn(queryClient, 'clear')
    const { result } = renderHook(() => useDeleteAccount(), { wrapper })
    act(() => result.current.mutate('wrong'))
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(clear).not.toHaveBeenCalled()
    expect(useSession.getState().session).not.toBeNull()
  })
})
