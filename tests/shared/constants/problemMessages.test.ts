import { describe, expect, it } from 'vitest'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'

describe('PROBLEM_MESSAGES', () => {
  it('has a readable message for every API error code', () => {
    for (const message of Object.values(PROBLEM_MESSAGES)) expect(message.trim()).not.toBe('')
    expect(PROBLEM_MESSAGES.unauthenticated).toBe('Your session ended. Sign in again.')
  })
})
