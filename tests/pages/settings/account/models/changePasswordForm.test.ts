import { describe, expect, it } from 'vitest'
import { PASSWORD_ERRORS } from '@/pages/settings/account/constants/accountCopy'
import { ChangePasswordFormSchema } from '@/pages/settings/account/models/changePasswordForm'
import { PASSWORDS_DIFFER } from '@/shared/models/passwordRules'

const valid = { currentPassword: 'old-password', newPassword: 'new-long-password', confirmPassword: 'new-long-password' }
const issues = (changes: Partial<typeof valid>) => {
  const result = ChangePasswordFormSchema.safeParse({ ...valid, ...changes })
  return result.success ? [] : result.error.issues.map((issue) => [issue.path[0], issue.message])
}

describe('ChangePasswordFormSchema', () => {
  it('accepts the current password and the new one typed twice', () => {
    expect(issues({})).toEqual([])
  })

  it('needs the current password, of at most 128 characters', () => {
    expect(issues({ currentPassword: '' })).toEqual([['currentPassword', PASSWORD_ERRORS.passwordRequired]])
    expect(issues({ currentPassword: 'a'.repeat(129) })).toEqual([['currentPassword', PASSWORD_ERRORS.passwordTooLong]])
  })

  it('checks the new password the way the API does', () => {
    expect(issues({ newPassword: 'short', confirmPassword: 'short' })).toEqual([['newPassword', 'Use at least 12 characters.']])
  })

  it('needs the new password typed twice the same', () => {
    expect(issues({ confirmPassword: 'other-long-password' })).toEqual([['confirmPassword', PASSWORDS_DIFFER]])
  })
})
