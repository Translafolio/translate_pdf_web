import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSignOutEverywhere } from '@/pages/settings/account/hooks/useSignOutEverywhere'
import { useSession } from '@/shared/stores/useSession'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

beforeEach(() => useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() }))

describe('useSignOutEverywhere', () => {
  it('ends every session, empties the cache and ends this one', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const { wrapper, queryClient } = createQueryWrapper()
    queryClient.setQueryData(['x'], 1)
    const { result } = renderHook(() => useSignOutEverywhere(), { wrapper })
    await act(() => result.current.mutateAsync())
    expect(del).toHaveBeenCalledWith('/sessions')
    expect(queryClient.getQueryData(['x'])).toBeUndefined()
    expect(useSession.getState()).toMatchObject({ session: null, endReason: 'signed_out_everywhere' })
  })

  it('changes nothing here when it failed, as the other sessions would go on', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(500))
    const { wrapper, queryClient } = createQueryWrapper()
    const clear = vi.spyOn(queryClient, 'clear')
    const { result } = renderHook(() => useSignOutEverywhere(), { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(clear).not.toHaveBeenCalled()
    expect(useSession.getState().session).not.toBeNull()
  })
})
