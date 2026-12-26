import type { LlmProvider } from '../models/api'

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

export const PROVIDER_BASE_URLS: Record<LlmProvider, string> = {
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

export const PROVIDER_VALUES = PROVIDERS.map((provider) => provider.value) as [LlmProvider, ...LlmProvider[]]

export const providerLabel = (provider: LlmProvider) =>
  PROVIDERS.find((candidate) => candidate.value === provider)?.label ?? provider
