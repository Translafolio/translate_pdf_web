import { describe, expect, it } from 'vitest'
import type { Problem, ProblemCode } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { problemFieldErrors } from '@/shared/utils/api/problemFields'

const apiError = (code: ProblemCode | null, status = 400, errors?: Problem['errors']) =>
  new ApiError(status, code ? ({ code, status, title: 'T', errors } as Problem) : null, null)

describe('problemFieldErrors', () => {
  const errors = [
    { field: 'name', message: 'Too long' },
    { field: 'other', message: 'Nope' },
  ] as Problem['errors']

  it('keeps the errors of the wanted fields', () => {
    expect(problemFieldErrors(apiError('invalid_request', 422, errors), ['name'])).toEqual([
      { field: 'name', message: 'Too long' },
    ])
  })

  it('is empty without field errors, and for other errors', () => {
    expect(problemFieldErrors(apiError('invalid_request', 422), ['name'])).toEqual([])
    expect(problemFieldErrors(new Error('x'), ['name'])).toEqual([])
  })
})
