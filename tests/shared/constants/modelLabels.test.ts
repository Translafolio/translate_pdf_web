import { describe, expect, it } from 'vitest'
import { MODEL_LABELS } from '@/shared/constants/modelLabels'

describe('MODEL_LABELS', () => {
  it('writes the size of a model’s context and output', () => {
    expect(MODEL_LABELS.context('128K')).toBe('128K context')
    expect(MODEL_LABELS.output('8K')).toBe('8K output')
  })

  it('says how many model calls reported no usage', () => {
    expect(MODEL_LABELS.unreportedCalls(2, 5)).toContain('2 of 5 model calls')
  })
})
