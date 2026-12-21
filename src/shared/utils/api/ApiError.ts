import type { FieldError, Problem, ProblemCode } from '../../models/api'

const isProblem = (value: unknown): value is Problem => {
  if (typeof value !== 'object' || value === null) return false
  const { code, status, title } = value as Record<string, unknown>
  return typeof code === 'string' && typeof status === 'number' && typeof title === 'string'
}

/**
 * A failed API response. `problem` is the RFC 9457 body when the API sent one;
 * it is null when something in between (a proxy, a gateway) answered instead.
 */
export class ApiError extends Error {
  readonly status: number
  readonly problem: Problem | null
  readonly retryAfterSeconds: number | null

  constructor(status: number, problem: Problem | null, retryAfterSeconds: number | null) {
    super(problem?.title ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    this.retryAfterSeconds = retryAfterSeconds
  }

  static fromResponse(response: Response, body: unknown): ApiError {
    const retryAfter = Number.parseInt(response.headers.get('Retry-After') ?? '', 10)
    return new ApiError(
      response.status,
      isProblem(body) ? body : null,
      Number.isNaN(retryAfter) ? null : retryAfter,
    )
  }

  get code(): ProblemCode | null {
    return this.problem?.code ?? null
  }

  get fieldErrors(): FieldError[] {
    return this.problem?.errors ?? []
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError
