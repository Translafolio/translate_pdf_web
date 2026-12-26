import { describe, expect, it } from 'vitest'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'

describe('modelsFound', () => {
  it('reports the number of models with the right noun', () => {
    expect(MODELS_COPY.modelsFound(0)).toBe('0 Ollama models found.')
    expect(MODELS_COPY.modelsFound(1)).toBe('1 Ollama model found.')
    expect(MODELS_COPY.modelsFound(2)).toBe('2 Ollama models found.')
  })
})
