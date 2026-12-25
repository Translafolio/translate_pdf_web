import { describe, expect, it } from 'vitest'
import type { TokenUsage } from '@/shared/models/api'
import { sumTokenUsage, unreportedNote } from '@/shared/utils/runs/tokenUsage'

describe('tokens', () => {
  const row = (changes: Partial<TokenUsage>) =>
    ({ prompt_tokens: 0, completion_tokens: 0, calls: 0, unreported_calls: 0, ...changes }) as TokenUsage

  it('adds up the rows', () => {
    const sum = sumTokenUsage([
      row({ prompt_tokens: 10, completion_tokens: 5, calls: 2, unreported_calls: 1 }),
      row({ prompt_tokens: 1, completion_tokens: 1, calls: 1 }),
    ])
    expect(sum).toEqual({ prompt: 11, completion: 6, total: 17, calls: 3, unreportedCalls: 1 })
  })

  it('has no note when every call reported its tokens', () => {
    expect(unreportedNote(sumTokenUsage([row({ calls: 2 })]))).toBeNull()
  })

  it('warns when counts are missing', () => {
    expect(unreportedNote(sumTokenUsage([row({ calls: 4, unreported_calls: 1 })]))).toContain('1 of 4 model calls')
  })
})
