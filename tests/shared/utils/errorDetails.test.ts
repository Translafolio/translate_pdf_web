import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/utils/api/ApiError'
import { requestDetails, taskDetails } from '@/shared/utils/errorDetails'

describe('requestDetails', () => {
  it('only includes known metadata even when the response contains private text', () => {
    const error = ApiError.fromResponse(new Response(null, { status: 429, headers: { 'Retry-After': '10' } }), {
      status: 429, code: 'too_many_attempts', title: 'secret', errors: [{ field: 'password', message: 'secret' }],
    })
    expect(requestDetails(error)).toEqual({ 'HTTP status': '429', 'Error code': 'too_many_attempts', 'Retry-After': '10 s' })
    expect(requestDetails(new ApiError(502, null, null))).toEqual({ 'HTTP status': '502' })
    const unknown = ApiError.fromResponse(new Response(null, { status: 400 }), { status: 400, title: 'private', code: 'secret' })
    expect(requestDetails(unknown)).toEqual({ 'HTTP status': '400' })
  })

  it('includes only recognized PDF diagnostics', () => {
    const pdf = (title: string) => new ApiError(422, { title, code: 'invalid_pdf', status: 422, errors: [] }, null)
    expect(requestDetails(pdf('Input file has an invalid PDF signature'))).toHaveProperty('PDF validation')
    expect(requestDetails(pdf('private'))).not.toHaveProperty('PDF validation')
  })

  it('identifies fetch failures without exception text', () => {
    expect(requestDetails(new TypeError('secret'))).toEqual({ 'Request error': 'Network request failed (TypeError)' })
    expect(requestDetails(new Error('secret'))).toBeUndefined()
  })
})

describe('taskDetails', () => {
  it('reports available codes and task ID for failures only', () => {
    const task = { id: '123', error: 'translation_failed', error_cause: 'model_not_found' } as const
    expect(taskDetails({ ...task, status: 'failed' })).toEqual({
      'Error code': 'translation_failed', 'Provider cause': 'model_not_found', 'Task ID': '123',
    })
    expect(taskDetails({ ...task, status: 'canceled' })).toBeUndefined()
    expect(taskDetails({ status: 'failed', error: null, error_cause: null })).toEqual({})
  })
})
