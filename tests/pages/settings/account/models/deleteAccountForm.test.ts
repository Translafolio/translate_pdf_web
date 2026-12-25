import { describe, expect, it } from 'vitest'
import { PASSWORD_ERRORS } from '@/pages/settings/account/constants/accountCopy'
import { DeleteAccountFormSchema } from '@/pages/settings/account/models/deleteAccountForm'

const issues = (password: string) => {
  const result = DeleteAccountFormSchema.safeParse({ password })
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('DeleteAccountFormSchema', () => {
  it('accepts a password', () => {
    expect(issues('my-password')).toEqual([])
  })

  it('needs a password of at most 128 characters', () => {
    expect(issues('')).toEqual([PASSWORD_ERRORS.passwordRequired])
    expect(issues('a'.repeat(129))).toEqual([PASSWORD_ERRORS.passwordTooLong])
  })
})
