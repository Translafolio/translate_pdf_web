import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '../../models/api.gen'
import { sessionStore } from '../storage/sessionStore'
import { ApiError } from './ApiError'

export const API_BASE_URL = '/v1'

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()

/**
 * Called when a request that carried a token answers 401: the session ended on
 * the server. A 401 without a token (a wrong password at sign-in) is not one.
 */
export const onUnauthorized = (listener: UnauthorizedListener) => {
  unauthorizedListeners.add(listener)
  return () => {
    unauthorizedListeners.delete(listener)
  }
}

export const authorizationHeader = (): Record<string, string> => {
  const session = sessionStore.get()
  return session ? { Authorization: `Bearer ${session.token}` } : {}
}

const authMiddleware: Middleware = {
  onRequest({ request }) {
    const session = sessionStore.get()
    if (session) request.headers.set('Authorization', `Bearer ${session.token}`)
    return request
  },
  onResponse({ request, response }) {
    if (response.status === 401 && request.headers.has('Authorization')) {
      sessionStore.clear()
      unauthorizedListeners.forEach((listener) => listener())
    }
    return response
  },
}

export const apiClient = createClient<paths>({ baseUrl: API_BASE_URL })
apiClient.use(authMiddleware)

type ApiResult<T> = { data?: T; error?: unknown; response: Response }

/** Returns the response body, or throws an ApiError carrying the Problem. */
export const unwrap = async <T>(request: Promise<ApiResult<T>>): Promise<T> => {
  const { data, error, response } = await request
  if (error !== undefined || !response.ok) throw ApiError.fromResponse(response, error)
  return data as T
}
