import { describe, expect, it } from 'vitest'
import { credentialFieldErrors } from '@/pages/models/utils/credentialErrors'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { ApiError } from '@/shared/utils/api/ApiError'

const problem = (code: string, errors: { field: string; message: string }[] = []) =>
  new ApiError(422, { code, status: 422, title: 't', errors } as never, null)

describe('credentialFieldErrors', () => {
  it('has none for an error that is not from the API, or that has no body', () => {
    expect(credentialFieldErrors(new Error('x'))).toEqual([])
    expect(credentialFieldErrors(new ApiError(502, null, null))).toEqual([])
  })

  it.each([
    ['credential_name_taken', 'name'],
    ['api_key_required', 'apiKey'],
    ['endpoint_not_allowed', 'baseUrl'],
  ] as const)('puts %s under its field', (code, field) => {
    expect(credentialFieldErrors(problem(code))).toEqual([{ field, message: PROBLEM_MESSAGES[code] }])
  })

  it('maps the API’s field errors onto the form’s fields, ignoring those it does not know', () => {
    const errors = [
      { field: 'name', message: 'a' },
      { field: 'provider', message: 'b' },
      { field: 'base_url', message: 'c' },
      { field: 'verify_tls', message: 'd' },
      { field: 'api_key', message: 'e' },
      { field: 'other', message: 'f' },
    ]
    expect(credentialFieldErrors(problem('validation_failed', errors))).toEqual([
      { field: 'name', message: 'a' },
      { field: 'provider', message: 'b' },
      { field: 'baseUrl', message: 'c' },
      { field: 'verifyTls', message: 'd' },
      { field: 'apiKey', message: 'e' },
    ])
  })
})
