import { describe, expect, it } from 'vitest'
import type { Run } from '@/shared/models/api'
import { runFailureHelp, runFailureShort } from '@/shared/utils/runs/runFailure'

const run = (changes: Partial<Run> = {}) => ({ status: 'completed', rendering: false, options: {}, ...changes }) as Run

describe('run failures', () => {
  it('does not know a run without an error', () => {
    expect(runFailureHelp(run({ error: null, error_cause: null }))).toMatchObject({ needsSettings: false })
    expect(runFailureShort(run({ error: null, error_cause: null }))).toBeNull()
  })

  it('explains the error of a step', () => {
    expect(runFailureHelp(run({ error: 'timed_out', error_cause: null })).message).toContain('too long')
    expect(runFailureShort(run({ error: 'timed_out', error_cause: null }))).toBe('took too long')
  })

  it('puts the step before the answer of the provider', () => {
    const help = runFailureHelp(run({ error: 'ocr_failed', error_cause: 'rate_limited' }))
    expect(help.message.startsWith('Reading the pages failed. ')).toBe(true)
    expect(runFailureShort(run({ error: 'ocr_failed', error_cause: 'rate_limited' }))).toBe('rate limited or out of credit')
  })

  it('gives the answer of the provider alone for a step without a prefix', () => {
    const help = runFailureHelp(run({ error: 'timed_out', error_cause: 'provider_auth_failed' }))
    expect(help.message.startsWith('The model provider refused')).toBe(true)
    expect(help.needsSettings).toBe(true)
  })
})

it('uses provider evidence to suggest a specific fix', () => {
  const failure = run({ error: 'ocr_failed', error_cause: 'provider_error' })
  const diagnostic = { kind: 'APIError', code: 'invalid_request_error', parameter: 'billing_mode', status: 402, retry_after: null }
  expect(runFailureHelp({ ...failure, provider_diagnostic: { ...diagnostic, reason: 'billing_mode' } }).message)
    .toContain('billing mode')
  expect(runFailureHelp({ ...failure, provider_diagnostic: { ...diagnostic, reason: 'image_unsupported' } }))
    .toMatchObject({ needsSettings: true, message: expect.stringContaining('image input') })
})
