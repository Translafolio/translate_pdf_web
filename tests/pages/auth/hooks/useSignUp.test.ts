import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { useSignUp } from '@/pages/auth/hooks/useSignUp'
import { useSession } from '@/shared/stores/useSession'

const session = { expires_at: '2999-01-01T00:00:00Z' }
const account = { username: 'jose', email: 'jose@example.com', password: 'a-long-password' }

beforeEach(() => {
  localStorage.clear()
  useSession.setState({ session: null, endReason: null })
})

describe('useSignUp', () => {
  it('creates the account, signs in with it and starts the session', async () => {
    const post = spyApi('POST').mockImplementation((path) => apiOk(path === '/sessions' ? session : {}))
    const { queryClient, wrapper } = createQueryWrapper()
    queryClient.setQueryData(['old'], 'data')
    const { result } = renderHook(() => useSignUp(), { wrapper })
    let outcome: unknown
    await act(async () => {
      outcome = await result.current.mutateAsync(account)
    })
    expect(outcome).toEqual({ session })
    expect(post).toHaveBeenCalledWith('/users', { body: account })
    expect(post).toHaveBeenCalledWith('/sessions', { body: { username: 'jose', password: 'a-long-password' } })
    expect(queryClient.getQueryData(['old'])).toBeUndefined()
    expect(useSession.getState().session).toEqual({ expiresAt: session.expires_at })
  })

  it('gives the sign-in error, and no session, when only signing in failed', async () => {
    spyApi('POST').mockImplementation((path) => (path === '/sessions' ? apiFailed(500) : apiOk({})))
    const { result } = renderHook(() => useSignUp(), { wrapper: createQueryWrapper().wrapper })
    let outcome: { session: unknown; signInError?: unknown } | undefined
    await act(async () => {
      outcome = await result.current.mutateAsync(account)
    })
    expect(outcome?.session).toBeNull()
    expect(outcome?.signInError).toBeDefined()
    expect(useSession.getState().session).toBeNull()
  })

  it('fails when the account could not be created', async () => {
    spyApi('POST').mockReturnValue(apiFailed(409, 'username_taken'))
    const { result } = renderHook(() => useSignUp(), { wrapper: createQueryWrapper().wrapper })
    await act(() => result.current.mutateAsync(account).catch(() => undefined))
    await waitFor(() => expect(result.current.error).toMatchObject({ code: 'username_taken' }))
  })
})
