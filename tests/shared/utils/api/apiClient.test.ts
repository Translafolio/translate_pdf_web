import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/utils/api/ApiError'
import { apiClient, API_BASE_URL, notifyUnauthorized, onUnauthorized, SESSION_HEADERS, unwrap } from '@/shared/utils/api/apiClient'
import { storedSession } from '@/shared/utils/storage/storedSession'

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const signIn = () => storedSession.set({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })

beforeEach(() => localStorage.clear())

describe('apiClient', () => {
  it('sends the session header to the versioned API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json([], 200))
    await apiClient.GET('/folders', { fetch: fetchMock })
    const request = fetchMock.mock.calls[0][0] as Request
    expect(new URL(request.url).pathname).toBe(`${API_BASE_URL}/folders`)
    expect(request.headers.get('Session-Transport')).toBe(SESSION_HEADERS['Session-Transport'])
  })

  it('ends the session when the API answers 401', async () => {
    signIn()
    const listener = vi.fn()
    const stop = onUnauthorized(listener)
    const fetchMock = vi.fn().mockResolvedValue(json({ code: 'unauthenticated', status: 401, title: 'x' }, 401))
    await apiClient.GET('/folders', { fetch: fetchMock })
    expect(listener).toHaveBeenCalledTimes(1)
    expect(storedSession.get()).toBeNull()
    stop()
  })

  it('keeps the session after a wrong password', async () => {
    signIn()
    const listener = vi.fn()
    const stop = onUnauthorized(listener)
    const fetchMock = vi.fn().mockResolvedValue(json({ code: 'invalid_login', status: 401, title: 'x' }, 401))
    await apiClient.GET('/folders', { fetch: fetchMock })
    expect(listener).not.toHaveBeenCalled()
    expect(storedSession.get()).not.toBeNull()
    stop()
  })

  it.each([['an empty body', new Response(null, { status: 401 })], ['text', new Response('nope', { status: 401 })]])(
    'treats %s on a 401 as the end of the session',
    async (_name, response) => {
      signIn()
      await apiClient.GET('/folders', { fetch: vi.fn().mockResolvedValue(response) })
      expect(storedSession.get()).toBeNull()
    },
  )

  it('does not touch other answers', async () => {
    signIn()
    const fetchMock = vi.fn().mockResolvedValue(json({ code: 'not_found', status: 404, title: 'x' }, 404))
    await apiClient.GET('/folders', { fetch: fetchMock })
    expect(storedSession.get()).not.toBeNull()
  })

  it('does nothing when nobody is signed in, and stops listening after unsubscribe', () => {
    const listener = vi.fn()
    const stop = onUnauthorized(listener)
    notifyUnauthorized()
    expect(listener).not.toHaveBeenCalled()
    stop()
    signIn()
    notifyUnauthorized()
    expect(listener).not.toHaveBeenCalled()
  })
})

describe('unwrap', () => {
  const response = (status: number) => new Response(null, { status })

  it('gives the data', async () => {
    expect(await unwrap(Promise.resolve({ data: { a: 1 }, response: response(200) }))).toEqual({ a: 1 })
  })

  it('throws the problem of an error', async () => {
    const problem = { code: 'not_found', status: 404, title: 'Not found' }
    const error = await unwrap(Promise.resolve({ error: problem, response: response(404) })).catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('not_found')
  })

  it('throws when the answer is not ok, even without an error body', async () => {
    await expect(unwrap(Promise.resolve({ response: new Response(null, { status: 500 }) }))).rejects.toBeInstanceOf(ApiError)
  })
})
