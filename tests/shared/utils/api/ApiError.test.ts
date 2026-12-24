import { describe, expect, it } from 'vitest'
import type { Problem } from '@/shared/models/api'
import { ApiError, isApiError } from '@/shared/utils/api/ApiError'

const problem = (changes: Partial<Problem> = {}) =>
  ({ type: 'about:blank', code: 'not_found', status: 404, title: 'Not found', ...changes }) as Problem

const response = (status: number, headers: Record<string, string> = {}) => new Response(null, { status, headers })

describe('ApiError', () => {
  it('uses the title of the problem as its message', () => {
    const error = new ApiError(404, problem(), null)
    expect(error.message).toBe('Not found')
    expect(error.name).toBe('ApiError')
    expect(error.code).toBe('not_found')
    expect(error.fieldErrors).toEqual([])
  })

  it('says only the status when no problem came', () => {
    const error = new ApiError(502, null, null)
    expect(error.message).toBe('Request failed with status 502')
    expect(error.code).toBeNull()
  })

  it('carries the field errors of the problem', () => {
    const errors = [{ field: 'name', message: 'Too long' }]
    expect(new ApiError(422, problem({ errors }), null).fieldErrors).toEqual(errors)
  })

  describe('fromResponse', () => {
    it('keeps a problem body and the retry delay', () => {
      const error = ApiError.fromResponse(response(429, { 'Retry-After': '30' }), problem({ status: 429 }))
      expect(error.status).toBe(429)
      expect(error.problem?.status).toBe(429)
      expect(error.retryAfterSeconds).toBe(30)
    })

    it('ignores a missing or unreadable retry delay', () => {
      expect(ApiError.fromResponse(response(500), null).retryAfterSeconds).toBeNull()
      expect(ApiError.fromResponse(response(500, { 'Retry-After': 'soon' }), null).retryAfterSeconds).toBeNull()
    })

    it.each([null, 'text', 5, {}, { code: 'x', status: 'no', title: 'T' }, { code: 'x', status: 1, title: 2 }])(
      'ignores a body that is not a problem: %j',
      (body) => {
        expect(ApiError.fromResponse(response(500), body).problem).toBeNull()
      },
    )
  })

  it('is recognised by isApiError', () => {
    expect(isApiError(new ApiError(500, null, null))).toBe(true)
    expect(isApiError(new Error('x'))).toBe(false)
    expect(isApiError(null)).toBe(false)
  })
})
