import type { ProblemCode } from '../../models/api'
import { isApiError } from './ApiError'

const SETTINGS_PROBLEMS = new Set<ProblemCode>([
  'llm_settings_required',
  'unknown_credential',
  'endpoint_not_allowed',
  'api_key_required',
])

/** Whether the fix for this error is in the model settings, so the message can link there. */
export const isSettingsProblem = (error: unknown) =>
  isApiError(error) && error.code !== null && SETTINGS_PROBLEMS.has(error.code)
