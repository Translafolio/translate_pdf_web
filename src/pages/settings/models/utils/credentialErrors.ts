import type { FieldError, ProblemCode } from '../../../../shared/models/api'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { PROBLEM_MESSAGES } from '../../../../shared/constants/problemMessages'
import type { CredentialFormValues } from '../models/credentialForm'

type FormField = keyof CredentialFormValues

const API_FIELDS: Record<string, FormField> = {
  name: 'name',
  provider: 'provider',
  base_url: 'baseUrl',
  verify_tls: 'verifyTls',
  api_key: 'apiKey',
}

const CODE_FIELDS: Partial<Record<ProblemCode, FormField>> = {
  credential_name_taken: 'name',
  api_key_required: 'apiKey',
  endpoint_not_allowed: 'baseUrl',
}

/** The fields an API error points at, with what to say under each. */
export const credentialFieldErrors = (error: unknown): Array<{ field: FormField; message: string }> => {
  if (!isApiError(error)) return []
  const code = error.code
  const byCode = code ? CODE_FIELDS[code] : undefined
  if (code && byCode) return [{ field: byCode, message: PROBLEM_MESSAGES[code] }]
  return error.fieldErrors.flatMap((fieldError: FieldError) => {
    const field = API_FIELDS[fieldError.field]
    return field ? [{ field, message: fieldError.message }] : []
  })
}
