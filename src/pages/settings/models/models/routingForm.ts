import { z } from 'zod'
import type { LlmSettings, LlmStepSettings } from '../../../../shared/models/api'
import { ROUTING_ERRORS } from '../constants/modelsCopy'

export const ROUTING_STEPS = ['default', 'translation', 'ocr', 'layout', 'font_selection'] as const
export type RoutingStep = (typeof ROUTING_STEPS)[number]
export type OptionalStep = Exclude<RoutingStep, 'default'>

const MODEL_PATTERN = /^[\x21-\x7E]+$/
const TOKENS_PATTERN = /^\d{1,9}$/
const MAX_TOKENS = 100_000_000

const tokens = (value: string) => (value === '' ? null : Number(value))
const validTokens = (value: string) => value === '' || (TOKENS_PATTERN.test(value) && Number(value) >= 1 && Number(value) <= MAX_TOKENS)

const stepSchema = z.object({
  /** Optional steps only: follow the default row instead. */
  useDefault: z.boolean(),
  credentialId: z.string(),
  model: z.string().trim(),
  contextWindow: z.string().trim(),
  maxOutput: z.string().trim(),
})

export type RoutingStepValues = z.infer<typeof stepSchema>

const checkStep = (step: RoutingStepValues, name: RoutingStep, context: z.RefinementCtx) => {
  const issue = (field: keyof RoutingStepValues, message: string) =>
    context.addIssue({ code: 'custom', path: [name, field], message })
  if (step.credentialId === '') issue('credentialId', ROUTING_ERRORS.credentialRequired)
  if (step.model === '') issue('model', ROUTING_ERRORS.modelRequired)
  else if (step.model.length > 80) issue('model', ROUTING_ERRORS.modelTooLong)
  else if (!MODEL_PATTERN.test(step.model)) issue('model', ROUTING_ERRORS.modelFormat)
  if (!validTokens(step.contextWindow)) issue('contextWindow', ROUTING_ERRORS.tokensFormat)
  if (!validTokens(step.maxOutput)) issue('maxOutput', ROUTING_ERRORS.tokensFormat)
  const window = tokens(step.contextWindow)
  const output = tokens(step.maxOutput)
  if (window !== null && output !== null && output >= window) issue('maxOutput', ROUTING_ERRORS.outputTooLarge)
}

/** Mirrors the API's `LlmSettings` rules (openapi.yaml). Rows that use the default aren't checked. */
export const RoutingFormSchema = z
  .object({
    default: stepSchema,
    translation: stepSchema,
    ocr: stepSchema,
    layout: stepSchema,
    font_selection: stepSchema,
  })
  .superRefine((values, context) => {
    for (const name of ROUTING_STEPS) {
      const step = values[name]
      if (name === 'default' || !step.useDefault) checkStep(step, name, context)
    }
  })

export type RoutingFormValues = z.infer<typeof RoutingFormSchema>

const fromStep = (step: LlmStepSettings | null | undefined, optional: boolean): RoutingStepValues => ({
  useDefault: optional && !step,
  credentialId: step?.credential_id ?? '',
  model: step?.model ?? '',
  contextWindow: step?.context_window_tokens?.toString() ?? '',
  maxOutput: step?.max_output_tokens?.toString() ?? '',
})

/** Form values from the saved settings; with none saved, the first credential is preselected. */
export const routingFormDefaults = (settings: LlmSettings | null, firstCredentialId: string | null): RoutingFormValues => {
  const defaults = fromStep(settings?.default, false)
  return {
    default: settings ? defaults : { ...defaults, credentialId: firstCredentialId ?? '' },
    translation: fromStep(settings?.translation, true),
    ocr: fromStep(settings?.ocr, true),
    layout: fromStep(settings?.layout, true),
    font_selection: fromStep(settings?.font_selection, true),
  }
}

const toStep = (step: RoutingStepValues): LlmStepSettings => ({
  credential_id: step.credentialId,
  model: step.model,
  context_window_tokens: tokens(step.contextWindow),
  max_output_tokens: tokens(step.maxOutput),
})

/** The `PUT /llm-settings` body: steps that use the default are sent as null. */
export const toLlmSettings = (values: RoutingFormValues): LlmSettings => {
  const optional = (step: RoutingStepValues) => (step.useDefault ? null : toStep(step))
  return {
    default: toStep(values.default),
    translation: optional(values.translation),
    ocr: optional(values.ocr),
    layout: optional(values.layout),
    font_selection: optional(values.font_selection),
  }
}
