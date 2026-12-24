import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { createSession, useSignIn, useStartSession } from '@/pages/auth/hooks/useSignIn'
import { useSession } from '@/shared/stores/useSession'

const session = { expires_at: '2999-01-01T00:00:00Z' }

beforeEach(() => {
  localStorage.clear()
  useSession.setState({ session: null, endReason: null })
})

describe('createSession', () => {
  it('posts the login, as it was given', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(session))
    expect(await createSession({ username: 'jose', password: 'x', remember_me: true })).toEqual(session)
    expect(post).toHaveBeenCalledWith('/sessions', { body: { username: 'jose', password: 'x', remember_me: true } })
  })

  it('throws what the API refused with', async () => {
    spyApi('POST').mockReturnValue(apiFailed(401, 'invalid_credentials'))
    await expect(createSession({ username: 'jose', password: 'x' })).rejects.toMatchObject({ code: 'invalid_credentials' })
  })
})

describe('useStartSession', () => {
  it('makes a session of the API current', () => {
    const { result } = renderHook(() => useStartSession())
    act(() => result.current(session as never))
    expect(useSession.getState().session).toEqual({ expiresAt: session.expires_at })
  })
})

describe('useSignIn', () => {
  it('signs in, drops the data of whoever was here, and starts the session', async () => {
    spyApi('POST').mockReturnValue(apiOk(session))
    const { queryClient, wrapper } = createQueryWrapper()
    queryClient.setQueryData(['old'], 'data')
    const { result } = renderHook(() => useSignIn(), { wrapper })
    await act(() => result.current.mutateAsync({ username: 'jose', password: 'x' }))
    expect(queryClient.getQueryData(['old'])).toBeUndefined()
    await waitFor(() => expect(useSession.getState().session).toEqual({ expiresAt: session.expires_at }))
  })

  it('keeps no session when it fails', async () => {
    spyApi('POST').mockReturnValue(apiFailed(401, 'invalid_credentials'))
    const { result } = renderHook(() => useSignIn(), { wrapper: createQueryWrapper().wrapper })
    await act(() => result.current.mutateAsync({ username: 'jose', password: 'x' }).catch(() => undefined))
    expect(useSession.getState().session).toBeNull()
  })
})
