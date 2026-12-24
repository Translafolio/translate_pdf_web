import type { Folder, User } from '@/shared/models/api'
import { apiFailed, apiOk, spyApi, type ApiInit, type FailureDetails } from './queryWrapper'

export type Answer = ((init: ApiInit) => unknown) | object | string | number | boolean | null | undefined

/** An answer that is an error response of the API. */
export class Failure {
  status: number
  code: string
  details: FailureDetails
  constructor(status: number, code = 'internal_error', details: FailureDetails = {}) {
    this.status = status
    this.code = code
    this.details = details
  }
}

const SHELL: Record<string, unknown> = {
  '/users/me': { id: 'user-1', username: 'jose', email: 'jose@example.com' } satisfies Partial<User>,
  '/folders': [] satisfies Folder[],
  '/runs': { items: [], next_cursor: null },
}

/**
 * Answers `GET`s by path. The calls every page's shell makes get empty answers; `routes` adds
 * or replaces them. A function answers from the request, a `Failure` is an error response,
 * any other value is the data, and a path nobody answers fails with 404.
 */
export const mockGet = (routes: Record<string, Answer> = {}) => {
  const answers = { ...SHELL, ...routes }
  return spyApi('GET').mockImplementation((path, init) => {
    if (!(path in answers)) return apiFailed(404, 'not_found')
    const answer = answers[path]
    const result = typeof answer === 'function' ? answer(init) : answer
    return result instanceof Failure ? apiFailed(result.status, result.code, result.details) : apiOk(result)
  })
}
