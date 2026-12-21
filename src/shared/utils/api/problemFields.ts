import type { FieldError } from '../../models/api'
import { isApiError } from './ApiError'

/** The API's field errors that belong to one of the given form fields. */
export const problemFieldErrors = <Field extends string>(
  error: unknown,
  fields: readonly Field[],
): Array<FieldError & { field: Field }> => {
  if (!isApiError(error)) return []
  const wanted = new Set<string>(fields)
  return error.fieldErrors.filter((fieldError): fieldError is FieldError & { field: Field } =>
    wanted.has(fieldError.field),
  )
}
