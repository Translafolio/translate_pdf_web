import type { LlmProvider } from '../../../../shared/models/api'

export type ProviderInfo = { value: LlmProvider; label: string }

/** Providers the API accepts, in the order people look for them. */
export const PROVIDERS: ProviderInfo[] = [
  { value: 'openai', label: 'OpenAI or compatible' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'groq', label: 'Groq' },
  { value: 'xai', label: 'xAI' },
  { value: 'together_ai', label: 'Together AI' },
  { value: 'fireworks_ai', label: 'Fireworks AI' },
  { value: 'ollama', label: 'Ollama' },
]

export const PROVIDER_VALUES = PROVIDERS.map((provider) => provider.value) as [LlmProvider, ...LlmProvider[]]

export const providerLabel = (provider: LlmProvider) =>
  PROVIDERS.find((candidate) => candidate.value === provider)?.label ?? provider
