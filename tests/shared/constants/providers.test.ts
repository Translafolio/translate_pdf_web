import { describe, expect, it } from 'vitest'
import type { LlmProvider } from '@/shared/models/api'
import { PROVIDERS, PROVIDER_VALUES, providerLabel } from '@/shared/constants/providers'

describe('PROVIDER_VALUES', () => {
  it('lists every provider once, and the values match', () => {
    expect(PROVIDER_VALUES).toEqual(PROVIDERS.map((provider) => provider.value))
    expect(new Set(PROVIDER_VALUES).size).toBe(PROVIDERS.length)
  })
})

describe('providerLabel', () => {
  it('writes a provider by its label, or by its value when unknown', () => {
    expect(providerLabel('anthropic')).toBe('Anthropic')
    expect(providerLabel('new_provider' as LlmProvider)).toBe('new_provider')
  })
})
