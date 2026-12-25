import { describe, expect, it } from 'vitest'
import { newPasswordSchema, PASSWORDS_DIFFER } from '@/shared/models/passwordRules'

describe('newPasswordSchema', () => {
  it('accepts a password of 12 to 128 characters', () => {
    expect(newPasswordSchema.safeParse('a'.repeat(12)).success).toBe(true)
    expect(newPasswordSchema.safeParse('a'.repeat(128)).success).toBe(true)
  })

  it('refuses a short password', () => {
    const result = newPasswordSchema.safeParse('short')
    expect(result.error?.issues[0].message).toBe('Use at least 12 characters.')
  })

  it('refuses a long password', () => {
    const result = newPasswordSchema.safeParse('a'.repeat(129))
    expect(result.error?.issues[0].message).toBe('Use at most 128 characters.')
  })

  it('refuses a password of only spaces', () => {
    const result = newPasswordSchema.safeParse(' '.repeat(20))
    expect(result.error?.issues[0].message).toBe("A password can't be only spaces.")
  })

  it('has a message for passwords that differ', () => {
    expect(PASSWORDS_DIFFER).toBe("The passwords don't match.")
  })
})
