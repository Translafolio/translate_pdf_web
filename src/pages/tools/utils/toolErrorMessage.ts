import type { ProblemCode } from '../../../shared/models/api'
import { isApiError } from '../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { TOOL_RUN_ERRORS } from '../constants/toolRunCopy'

/** With several files, the usual messages about "that file" don't say which one. */
const SEVERAL_FILES_MESSAGES: Partial<Record<ProblemCode, string>> = {
  file_too_large: TOOL_RUN_ERRORS.tooLarge,
  invalid_pdf: TOOL_RUN_ERRORS.invalidPdf,
}

/** A readable message for a tool that failed. `inputs` is how many files it was given. */
export const toolErrorMessage = (error: unknown, inputs: number): string => {
  const code = isApiError(error) ? error.code : null
  if (code === 'invalid_request') return TOOL_RUN_ERRORS.refused
  const message = code !== null && inputs > 1 ? SEVERAL_FILES_MESSAGES[code] : undefined
  return message ?? errorMessage(error)
}
