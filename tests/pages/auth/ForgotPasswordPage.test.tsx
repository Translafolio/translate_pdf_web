import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'

const open = () => renderPage(<ForgotPasswordPage />, { path: '/forgot-password' })

describe('ForgotPasswordPage', () => {
  it('validates the email and keeps the sign-in link', async () => {
    const post = spyApi('POST')
    await open()
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute('href', '/login')
  })

  it('rejects malformed and overlong email addresses', async () => {
    const post = spyApi('POST')
    await open()
    const email = screen.getByLabelText('Email')
    await userEvent.type(email, 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    await userEvent.clear(email)
    await userEvent.type(email, `${'a'.repeat(250)}@x.io`)
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('sends a trimmed address and shows the generic answer', async () => {
    const post = spyApi('POST').mockImplementation(() => apiOk(undefined))
    await open()
    await userEvent.type(screen.getByLabelText('Email'), ' name@example.com ')
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    await waitFor(() => expect(post).toHaveBeenCalledWith('/password-resets', { body: { email: 'name@example.com' } }))
    expect(await screen.findByText(/If that address has an account/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument()
  })

  it('shows transport errors and lets the visitor retry', async () => {
    const post = spyApi('POST').mockImplementation(() => apiFailed(503, 'unavailable'))
    await open()
    await userEvent.type(screen.getByLabelText('Email'), 'name@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByText(PROBLEM_MESSAGES.unavailable)).toBeInTheDocument()
    post.mockImplementation(() => apiOk(undefined))
    await userEvent.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByText('Check your email')).toBeInTheDocument()
  })
})
