import { PDF_MESSAGES, PROBLEM_MESSAGES } from '../constants/problemMessages'
import type { Run } from '../models/api'
import { isApiError } from './api/ApiError'

export type ErrorDetails = Record<string, string>

/** Only expose known diagnostics, never exception messages, field values or response bodies. */
export const requestDetails = (error: unknown): ErrorDetails | undefined => {
  if (error instanceof TypeError) return { 'Request error': 'Network request failed (TypeError)' }
  if (!isApiError(error)) return undefined

  const details: ErrorDetails = { 'HTTP status': String(error.status) }
  if (error.code && Object.hasOwn(PROBLEM_MESSAGES, error.code)) details['Error code'] = error.code
  if (error.code === 'invalid_pdf' && PDF_MESSAGES.has(error.message)) details['PDF validation'] = error.message
  if (error.retryAfterSeconds !== null) details['Retry-After'] = `${error.retryAfterSeconds} s`
  return details
}

type Task = Pick<Run, 'status' | 'error' | 'error_cause'> & { id?: string }

export const taskDetails = (task: Task): ErrorDetails | undefined => {
  if (task.status !== 'failed') return undefined
  const details: ErrorDetails = {}
  if (task.error) details['Error code'] = task.error
  if (task.error_cause) details['Provider cause'] = task.error_cause
  if (task.id) details['Task ID'] = task.id
  return details
}
