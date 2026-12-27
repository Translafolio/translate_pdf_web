import { NETWORK_ERROR_MESSAGE, PDF_MESSAGES, PROBLEM_MESSAGES, UNKNOWN_ERROR_MESSAGE } from '../../constants/problemMessages'
import { isApiError } from './ApiError'

/** A readable message for any error thrown by an API call. */
export const errorMessage = (error: unknown): string => {
  if (isApiError(error)) {
    if (error.code === 'invalid_pdf') return PDF_MESSAGES.get(error.message) ?? PROBLEM_MESSAGES.invalid_pdf
    if (error.code && Object.hasOwn(PROBLEM_MESSAGES, error.code)) return PROBLEM_MESSAGES[error.code]
    // No Problem body: a proxy or gateway answered, so the API itself is unreachable.
    return error.status >= 500 ? NETWORK_ERROR_MESSAGE : UNKNOWN_ERROR_MESSAGE
  }
  if (error instanceof TypeError) return NETWORK_ERROR_MESSAGE
  return UNKNOWN_ERROR_MESSAGE
}
