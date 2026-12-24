import { describe, expect, it } from 'vitest'
import { SignInFormSchema, SignUpFormSchema } from '@/pages/auth/models/authForms'

/** The first message of the issues, by field. */
const issues = (result: { error?: { issues: { path: PropertyKey[]; message: string }[] } }) => {
  const first: Record<string, string> = {}
  for (const issue of result.error?.issues ?? []) first[issue.path.join('.')] ??= issue.message
  return first
}

describe('SignInFormSchema', () => {
  it('accepts a username and a password', () => {
    expect(SignInFormSchema.safeParse({ username: ' jose ', password: 'secret', rememberMe: false })).toMatchObject({
      success: true,
      data: { username: 'jose' },
    })
  })

  it('asks for both, and limits their length', () => {
    expect(issues(SignInFormSchema.safeParse({ username: ' ', password: '', rememberMe: false }))).toEqual({
      username: 'Enter your username.',
      password: 'Enter your password.',
    })
    expect(issues(SignInFormSchema.safeParse({ username: 'a'.repeat(65), password: 'a'.repeat(129), rememberMe: false }))).toEqual({
      username: 'Use at most 64 characters.',
      password: 'Use at most 128 characters.',
    })
  })
})

describe('SignUpFormSchema', () => {
  const valid = { username: 'jose.n', email: 'jose@example.com', password: 'a-long-password', confirmPassword: 'a-long-password' }

  it('accepts a new account', () => {
    expect(SignUpFormSchema.safeParse(valid).success).toBe(true)
  })

  it('checks the username', () => {
    expect(issues(SignUpFormSchema.safeParse({ ...valid, username: 'ab' }))).toEqual({ username: 'Use at least 3 characters.' })
    expect(issues(SignUpFormSchema.safeParse({ ...valid, username: 'a'.repeat(65) }))).toEqual({ username: 'Use at most 64 characters.' })
    expect(issues(SignUpFormSchema.safeParse({ ...valid, username: '-jose' }))).toHaveProperty('username', expect.stringContaining('Start with a letter or number'))
  })

  it('checks the email', () => {
    expect(issues(SignUpFormSchema.safeParse({ ...valid, email: '' }))).toEqual({ email: 'Enter your email.' })
    expect(issues(SignUpFormSchema.safeParse({ ...valid, email: `${'a'.repeat(250)}@x.io` }))).toEqual({ email: 'Use at most 254 characters.' })
    expect(issues(SignUpFormSchema.safeParse({ ...valid, email: 'not an email' }))).toEqual({ email: 'Enter an email like name@example.com.' })
  })

  it('checks the password, and that it was typed twice', () => {
    expect(issues(SignUpFormSchema.safeParse({ ...valid, password: 'short', confirmPassword: 'short' }))).toHaveProperty('password')
    expect(issues(SignUpFormSchema.safeParse({ ...valid, confirmPassword: 'other-password-123' }))).toEqual({ confirmPassword: "The passwords don't match." })
  })
})
