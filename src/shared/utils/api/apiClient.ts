import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '../../models/api.gen'
import { storedSession } from '../storage/storedSession'
import { ApiError } from './ApiError'

export const API_BASE_URL = '/v1'

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()

/**
 * Asks the API to keep the session's token in an HttpOnly cookie, and lets it
 * accept that cookie. Every request needs it: other sites can make a browser
 * send the cookie, but not this header.
 */
export const SESSION_HEADERS = { 'Session-Transport': 'cookie' } as const

/**
 * Called when a request of a signed-in page answers 401: the session ended on
 * the server. A wrong password, at sign-in or typed again to confirm, is not one.
 */
export const onUnauthorized = (listener: UnauthorizedListener) => {
  unauthorizedListeners.add(listener)
  return () => {
    unauthorizedListeners.delete(listener)
  }
}

/** Ends the local session, if there is one, after the API refused its cookie. */
export const notifyUnauthorized = () => {
  if (!storedSession.get()) return
  storedSession.clear()
  unauthorizedListeners.forEach((listener) => listener())
}

const isWrongPassword = (problem: unknown) =>
  typeof problem === 'object' && problem !== null && (problem as { code?: unknown }).code === 'invalid_login'

const authMiddleware: Middleware = {
  async onResponse({ response }) {
    if (response.status !== 401) return response
    // A wrong password leaves the session as it is.
    const problem: unknown = await response
      .clone()
      .json()
      .catch(() => null)
    if (!isWrongPassword(problem)) notifyUnauthorized()
    return response
  },
}

export const apiClient = createClient<paths>({ baseUrl: API_BASE_URL, headers: SESSION_HEADERS })
apiClient.use(authMiddleware)

type ApiResult<T> = { data?: T; error?: unknown; response: Response }

/** Returns the response body, or throws an ApiError carrying the Problem. */
export const unwrap = async <T>(request: Promise<ApiResult<T>>): Promise<T> => {
  const { data, error, response } = await request
  if (error !== undefined || !response.ok) throw ApiError.fromResponse(response, error)
  return data as T
}
