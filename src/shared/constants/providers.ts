import type { LlmCredential, LlmProvider } from '../models/api'

export type ProviderChoice = LlmProvider | 'custom'
export type ProviderInfo = { value: ProviderChoice; label: string }

/** Provider choices, in the order people look for them. */
export const PROVIDERS: ProviderInfo[] = [
  { value: 'openai', label: 'OpenAI' },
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
  { value: 'custom', label: 'Custom' },
]

export const PROVIDER_BASE_URLS: Record<ProviderChoice, string> = {
  custom: 'https://api.example.com/v1',
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  gemini: 'https://generativelanguage.googleapis.com',
  mistral: 'https://api.mistral.ai/v1',
  deepseek: 'https://api.deepseek.com',
  openrouter: 'https://openrouter.ai/api/v1',
  groq: 'https://api.groq.com/openai/v1',
  xai: 'https://api.x.ai/v1',
  together_ai: 'https://api.together.ai/v1',
  fireworks_ai: 'https://api.fireworks.ai/inference/v1',
  ollama: 'http://localhost:11434',
}

export const PROVIDER_VALUES = PROVIDERS.map((provider) => provider.value) as [ProviderChoice, ...ProviderChoice[]]

// The API stores custom endpoints as OpenAI-compatible credentials.
export const credentialProvider = (credential: LlmCredential): ProviderChoice =>
  credential.provider === 'openai' && credential.base_url ? 'custom' : credential.provider

export const providerLabel = (provider: ProviderChoice) =>
  PROVIDERS.find((candidate) => candidate.value === provider)?.label ?? provider
