import { describe, expect, it } from 'vitest'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import { routingFieldErrors, routingGeneralError } from '@/pages/models/utils/routingErrors'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { ApiError } from '@/shared/utils/api/ApiError'

const problem = (code: string, errors: { field: string; message: string }[] = []) =>
  new ApiError(422, { code, status: 422, title: 't', errors } as never, null)

describe('routingFieldErrors', () => {
  it('has none for an error that is not from the API', () => {
    expect(routingFieldErrors(new Error('x'))).toEqual([])
  })

  it('maps each API field onto the form’s field of its step', () => {
    const errors = ['credential_id', 'model', 'context_window_tokens', 'max_output_tokens'].map((field) => ({ field: `ocr.${field}`, message: field }))
    expect(routingFieldErrors(problem('validation_failed', errors))).toEqual([
      { field: 'ocr.credentialId', message: 'credential_id' },
      { field: 'ocr.model', message: 'model' },
      { field: 'ocr.contextWindow', message: 'context_window_tokens' },
      { field: 'ocr.maxOutput', message: 'max_output_tokens' },
    ])
  })

  it('ignores errors that name no step, an unknown step or an unknown field', () => {
    const error = problem('validation_failed', [
      { field: 'translation.model', message: 'a' },
      { field: 'model', message: 'no step' },
      { field: '.model', message: 'empty step' },
      { field: 'nonsense.model', message: 'not a step' },
      { field: 'ocr.unknown', message: 'not a field' },
    ])
    expect(routingFieldErrors(error)).toEqual([{ field: 'translation.model', message: 'a' }])
  })

  it('says a credential that no longer exists in its own words', () => {
    expect(routingFieldErrors(problem('unknown_credential', [{ field: 'default.credential_id', message: 'unknown' }]))).toEqual([
      { field: 'default.credentialId', message: MODELS_COPY.unknownCredential },
    ])
  })
})

describe('routingGeneralError', () => {
  it('names the error only when the API gave a code', () => {
    expect(routingGeneralError(new Error('x'))).toBeNull()
    expect(routingGeneralError(new ApiError(502, null, null))).toBeNull()
    expect(routingGeneralError(problem('credential_in_use'))).toBe(PROBLEM_MESSAGES.credential_in_use)
  })
})
