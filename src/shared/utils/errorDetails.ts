import { PDF_MESSAGES, PROBLEM_MESSAGES } from '../constants/problemMessages'
import type { LlmSettings, Run } from '../models/api'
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

type Task = Pick<Run, 'status' | 'error' | 'error_cause'> & {
  id?: string
  provider_diagnostic?: Run['provider_diagnostic']
  options?: { ocr_engine?: string; llm?: LlmSettings | null }
  model?: string | null
  finished_at?: string | null
}

export const taskDetails = (task: Task): ErrorDetails | undefined => {
  if (task.status !== 'failed') return undefined
  const details: ErrorDetails = {}
  if (task.error) details['Error code'] = task.error
  if (task.error_cause) details['Provider cause'] = task.error_cause
  if (task.error === 'ocr_failed' && task.options?.ocr_engine) details['OCR engine'] = task.options.ocr_engine
  if (task.error_cause) {
    const settings = task.options?.llm
    if (task.error === 'ocr_failed') {
      const model = task.model ?? settings?.ocr?.model ?? settings?.default.model
      if (model) details['OCR model'] = model
    }
    if (task.error === 'translation_failed' && settings) {
      details['Translation model'] = (settings.translation ?? settings.default).model
    }
    if (task.finished_at) details['Failed at'] = task.finished_at
  }
  const diagnostic = task.provider_diagnostic
  if (diagnostic) {
    details['Exception'] = diagnostic.kind
    if (diagnostic.code) details['Provider code'] = diagnostic.code
    if (diagnostic.parameter) details['Rejected parameter'] = diagnostic.parameter
    if (diagnostic.status !== null) details['Provider HTTP status'] = String(diagnostic.status)
    if (diagnostic.reason) details['Likely reason'] = diagnostic.reason
    if (diagnostic.retry_after !== null) details['Retry-After'] = `${diagnostic.retry_after} s`
  }
  if (task.id) details['Task ID'] = task.id
  return details
}
