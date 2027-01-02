import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'

const token = 'a'.repeat(43)
const open = (hash = `#token=${token}`) => {
  window.history.pushState({}, '', `/reset-password${hash}`)
  return renderPage(<ResetPasswordPage />, { path: '/reset-password' })
}

afterEach(() => window.history.replaceState({}, '', '/'))

describe('ResetPasswordPage', () => {
  it('hides the fragment and refuses a missing or malformed link', async () => {
    const post = spyApi('POST')
    await open('#token=bad')
    expect(window.location.hash).toBe('')
    expect(screen.getByText('Reset link missing')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute('href', '/login')
    expect(post).not.toHaveBeenCalled()
  })

  it('refuses a missing token when the address has no fragment', async () => {
    const post = spyApi('POST')
    await open('')
    expect(window.location.hash).toBe('')
    expect(screen.getByText('Reset link missing')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('validates password and confirmation, then submits once', async () => {
    const post = spyApi('POST').mockImplementation(() => apiOk(undefined))
    await open()
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    expect(screen.getByText('Use at least 12 characters.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('New password'), 'long-new-password')
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'different-password')
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    expect(screen.getByText("The passwords don't match.")).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
    await userEvent.clear(screen.getByLabelText('Confirm new password'))
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'long-new-password')
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/password-resets/confirm', {
        body: { token, new_password: 'long-new-password' },
      }),
    )
    expect(await screen.findByText('Password changed')).toBeInTheDocument()
    expect(window.location.hash).toBe('')
  })

  it('shows an expired link error', async () => {
    spyApi('POST').mockImplementation(() => apiFailed(422, 'invalid_reset_link'))
    await open()
    await userEvent.type(screen.getByLabelText('New password'), 'long-new-password')
    await userEvent.type(screen.getByLabelText('Confirm new password'), 'long-new-password')
    await userEvent.click(screen.getByRole('button', { name: 'Reset password' }))
    expect(await screen.findByText(PROBLEM_MESSAGES.invalid_reset_link)).toBeInTheDocument()
  })
})
