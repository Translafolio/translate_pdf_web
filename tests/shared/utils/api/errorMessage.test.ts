import { describe, expect, it } from 'vitest'
import { NETWORK_ERROR_MESSAGE, PROBLEM_MESSAGES, UNKNOWN_ERROR_MESSAGE } from '@/shared/constants/problemMessages'
import type { Problem, ProblemCode } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { errorMessage } from '@/shared/utils/api/errorMessage'

const apiError = (code: ProblemCode | null, status = 400, errors?: Problem['errors']) =>
  new ApiError(status, code ? ({ code, status, title: 'T', errors } as Problem) : null, null)

describe('errorMessage', () => {
  it('uses the message of the problem code', () => {
    expect(errorMessage(apiError('invalid_login', 401))).toBe(PROBLEM_MESSAGES.invalid_login)
  })

  it('blames the network when a gateway answered with a server error', () => {
    expect(errorMessage(apiError(null, 502))).toBe(NETWORK_ERROR_MESSAGE)
  })

  it('does not know what a gateway answered with a client error', () => {
    expect(errorMessage(apiError(null, 404))).toBe(UNKNOWN_ERROR_MESSAGE)
  })

  it('blames the network for a failed fetch', () => {
    expect(errorMessage(new TypeError('Failed to fetch'))).toBe(NETWORK_ERROR_MESSAGE)
  })

  it('does not know any other error', () => {
    expect(errorMessage(new Error('boom'))).toBe(UNKNOWN_ERROR_MESSAGE)
    expect(errorMessage('boom')).toBe(UNKNOWN_ERROR_MESSAGE)
  })
})
