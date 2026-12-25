import { describe, expect, it } from 'vitest'
import type { Problem, ProblemCode } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { isSettingsProblem } from '@/shared/utils/api/isSettingsProblem'

const apiError = (code: ProblemCode | null, status = 400, errors?: Problem['errors']) =>
  new ApiError(status, code ? ({ code, status, title: 'T', errors } as Problem) : null, null)

describe('isSettingsProblem', () => {
  it.each(['llm_settings_required', 'unknown_credential', 'endpoint_not_allowed', 'api_key_required'] as const)(
    'is true for %s',
    (code) => {
      expect(isSettingsProblem(apiError(code))).toBe(true)
    },
  )

  it('is false for other problems, for no problem and for other errors', () => {
    expect(isSettingsProblem(apiError('not_found'))).toBe(false)
    expect(isSettingsProblem(apiError(null))).toBe(false)
    expect(isSettingsProblem(new Error('x'))).toBe(false)
  })
})
