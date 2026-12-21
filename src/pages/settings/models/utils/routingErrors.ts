import type { FieldPath } from 'react-hook-form'
import { PROBLEM_MESSAGES } from '../../../../shared/constants/problemMessages'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { MODELS_COPY } from '../constants/modelsCopy'
import { ROUTING_STEPS, type RoutingFormValues, type RoutingStep } from '../models/routingForm'

type RoutingField = FieldPath<RoutingFormValues>

const API_FIELDS: Record<string, 'credentialId' | 'model' | 'contextWindow' | 'maxOutput'> = {
  credential_id: 'credentialId',
  model: 'model',
  context_window_tokens: 'contextWindow',
  max_output_tokens: 'maxOutput',
}

const isStep = (value: string): value is RoutingStep => (ROUTING_STEPS as readonly string[]).includes(value)

/** Maps the API's `default.model`-style field errors onto the form's fields. */
export const routingFieldErrors = (error: unknown): Array<{ field: RoutingField; message: string }> => {
  if (!isApiError(error)) return []
  return error.fieldErrors.flatMap(({ field, message }) => {
    const [step, apiField] = field.split('.')
    const formField = apiField ? API_FIELDS[apiField] : undefined
    if (!step || !isStep(step) || !formField) return []
    const text = error.code === 'unknown_credential' ? MODELS_COPY.unknownCredential : message
    return [{ field: `${step}.${formField}` as RoutingField, message: text }]
  })
}

/** What to say above the form when no field can carry the error. */
export const routingGeneralError = (error: unknown) =>
  isApiError(error) && error.code ? PROBLEM_MESSAGES[error.code] : null
