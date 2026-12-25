import { describe, expect, it } from 'vitest'
import { ROUTING_ERRORS } from '@/pages/models/constants/modelsCopy'
import { ROUTING_STEPS, routingFormDefaults, RoutingFormSchema, toLlmSettings } from '@/pages/models/models/routingForm'
import { makeLlmSettings, makeStepSettings } from '@support/factories'

const settings = makeLlmSettings()
const messages = (changes: Record<string, string | boolean>, step = 'default') => {
  const values = routingFormDefaults(settings, 'c1')
  const result = RoutingFormSchema.safeParse({ ...values, [step]: { ...values[step as 'default'], ...changes } })
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('ROUTING_STEPS', () => {
  it('starts with the default, then each step', () => {
    expect(ROUTING_STEPS).toEqual(['default', 'translation', 'ocr', 'layout', 'font_selection'])
  })
})

describe('RoutingFormSchema', () => {
  it('accepts the saved settings', () => {
    expect(messages({})).toEqual([])
  })

  it('needs a credential and a model', () => {
    expect(messages({ credentialId: '', model: '' })).toEqual([ROUTING_ERRORS.credentialRequired, ROUTING_ERRORS.modelRequired])
  })

  it('checks the length and the format of the model name', () => {
    expect(messages({ model: 'a'.repeat(81) })).toEqual([ROUTING_ERRORS.modelTooLong])
    expect(messages({ model: 'two words' })).toEqual([ROUTING_ERRORS.modelFormat])
  })

  it('checks the token limits', () => {
    expect(messages({ maxOutput: '0' })).toEqual([ROUTING_ERRORS.tokensFormat])
    expect(messages({ contextWindow: 'abc' })).toEqual([ROUTING_ERRORS.tokensFormat])
    expect(messages({ maxOutput: '100000001' })).toEqual([ROUTING_ERRORS.tokensFormat])
    expect(messages({ contextWindow: '1000000000' })).toEqual([ROUTING_ERRORS.tokensFormat])
  })

  it('needs the output to be less than the context window', () => {
    expect(messages({ contextWindow: '10', maxOutput: '10' })).toEqual([ROUTING_ERRORS.outputTooLarge])
    expect(messages({ contextWindow: '10', maxOutput: '9' })).toEqual([])
    expect(messages({ contextWindow: '10' })).toEqual([])
  })

  it('does not check a step that uses the default, but does check one that does not', () => {
    expect(messages({ useDefault: true, credentialId: '', model: '' }, 'translation')).toEqual([])
    expect(messages({ useDefault: false, credentialId: '', model: '' }, 'translation')).toEqual([
      ROUTING_ERRORS.credentialRequired,
      ROUTING_ERRORS.modelRequired,
    ])
  })

  it('checks the default even when its useDefault is set', () => {
    expect(messages({ useDefault: true, model: '' })).toEqual([ROUTING_ERRORS.modelRequired])
  })
})

describe('routingFormDefaults', () => {
  it('preselects the first credential when nothing is saved', () => {
    const values = routingFormDefaults(null, 'c9')
    expect(values.default).toEqual({ useDefault: false, credentialId: 'c9', model: '', contextWindow: '', maxOutput: '' })
    expect(values.translation.useDefault).toBe(true)
  })

  it('starts from the saved settings', () => {
    const values = routingFormDefaults(
      makeLlmSettings({ translation: makeStepSettings('c2', 'm', { context_window_tokens: 10, max_output_tokens: 5 }) }),
      'c9',
    )
    expect(values.default).toMatchObject({ credentialId: 'c1', model: 'gpt-4o', useDefault: false })
    expect(values.translation).toEqual({ useDefault: false, credentialId: 'c2', model: 'm', contextWindow: '10', maxOutput: '5' })
    expect(values.layout.useDefault).toBe(true)
    expect(values.ocr.model).toBe('text-only')
  })
})

describe('toLlmSettings', () => {
  it('sends steps that use the default as null', () => {
    const body = toLlmSettings(routingFormDefaults(settings, 'c1'))
    expect(body.translation).toBeNull()
    expect(body.layout).toBeNull()
    expect(body.font_selection).toBeNull()
    expect(body.ocr).toEqual(settings.ocr)
    expect(body.default).toEqual(settings.default)
  })

  it('sends the token limits as numbers, or null when empty', () => {
    const values = routingFormDefaults(settings, 'c1')
    values.translation = { useDefault: false, credentialId: 'c1', model: 'm', contextWindow: '8000', maxOutput: '' }
    expect(toLlmSettings(values).translation).toEqual({ credential_id: 'c1', model: 'm', context_window_tokens: 8000, max_output_tokens: null })
  })
})
