import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Failure } from '@support/mockApi'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'
import { validateSignInSearch } from '@/app/searchParams'
import SignInForm from '@/pages/auth/components/SignInForm'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { useSession } from '@/shared/stores/useSession'

const session = { expires_at: '2999-01-01T00:00:00Z' }

/** Answers `POST /sessions`; a Failure is the error response. */
const mockSignIn = (answer: unknown = session) =>
  spyApi('POST').mockImplementation(() =>
    answer instanceof Failure ? apiFailed(answer.status, answer.code, answer.details) : apiOk(answer),
  )

const open = (url = '/login') =>
  renderPage(<SignInForm />, { path: '/login', url, validateSearch: validateSignInSearch })
const fillIn = async () => {
  await userEvent.type(screen.getByLabelText('Username'), 'jose')
  await userEvent.type(screen.getByLabelText('Password'), 'a-long-password')
}
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

beforeEach(() => {
  localStorage.clear()
  useSession.setState({ session: null, endReason: null })
})

describe('SignInForm', () => {
  it('asks for both fields before signing in', async () => {
    const post = mockSignIn()
    await open()
    await submit()
    expect(await screen.findByText('Enter your username.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('signs in and goes home, remembering only when asked', async () => {
    const post = mockSignIn()
    const { router } = await open()
    await fillIn()
    await submit()
    await waitFor(() => expect(useSession.getState().session).toEqual({ expiresAt: session.expires_at }))
    expect(post).toHaveBeenCalledWith('/sessions', { body: { username: 'jose', password: 'a-long-password' } })
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('sends remember_me when ticked, and returns to the page that asked', async () => {
    const post = mockSignIn()
    const { router } = await open('/login?redirect=/documents%3Fq%3Dx')
    await fillIn()
    await userEvent.click(screen.getByRole('checkbox', { name: /Remember me/ }))
    await submit()
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/sessions', {
        body: { username: 'jose', password: 'a-long-password', remember_me: true },
      }),
    )
    await waitFor(() => expect(router.state.location.href).toBe('/documents?q=x'))
  })

  it('puts the API field errors under their fields', async () => {
    mockSignIn(new Failure(401, 'invalid_credentials', { errors: [{ field: 'password', message: 'Wrong password.' }] }))
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText('Wrong password.')).toBeInTheDocument()
    expect(useSession.getState().session).toBeNull()
  })

  it('tells when the server does not know remember me', async () => {
    mockSignIn(new Failure(422, 'validation_failed', { errors: [{ field: 'remember_me', message: 'unknown' }] }))
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText(/doesn't support “Remember me”/)).toBeInTheDocument()
  })

  it('shows any other failure in an alert, replacing the earlier notice', async () => {
    mockSignIn(new Failure(500))
    await open()
    act(() => useSession.setState({ endReason: 'expired' }))
    expect(screen.getByText('Your session ended. Sign in again to continue.')).toBeInTheDocument()
    await fillIn()
    await submit()
    expect(await screen.findByText("Couldn't sign you in")).toBeInTheDocument()
    expect(screen.queryByText('Your session ended. Sign in again to continue.')).not.toBeInTheDocument()
  })

  it.each([
    ['deleted', 'Your account and everything in it were deleted.'],
    ['signed_out_everywhere', 'You are signed out on every device.'],
    ['sign_out_failed', /may still be signed in/],
  ] as const)('explains why the session ended: %s', async (reason, text) => {
    await open()
    act(() => useSession.setState({ endReason: reason }))
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('shows no notice for a plain sign out', async () => {
    await open()
    act(() => useSession.setState({ endReason: 'signed_out' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('links to the sign-up page', async () => {
    await open()
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register')
    expect(screen.getByRole('link', { name: 'Forgot your password?' })).toHaveAttribute('href', '/forgot-password')
  })

  describe('after too many attempts', () => {
    beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
    afterEach(() => vi.useRealTimers())

    it('counts down the wait the server asked for', async () => {
      mockSignIn(new Failure(429, 'too_many_attempts', { retryAfter: 3 }))
      await open()
      await fillIn()
      await submit()
      const locked = await screen.findByRole('button', { name: 'Try again in 3s' })
      expect(locked).toBeDisabled()
      expect(screen.getByText(PROBLEM_MESSAGES.too_many_attempts)).toBeInTheDocument()
      await act(() => vi.advanceTimersByTimeAsync(3500))
      expect(await screen.findByRole('button', { name: 'Sign in' })).toBeEnabled()
    })

    it('waits 30 seconds when the server gave no time', async () => {
      mockSignIn(new Failure(429, 'too_many_attempts'))
      await open()
      await fillIn()
      await submit()
      expect(await screen.findByRole('button', { name: 'Try again in 30s' })).toBeDisabled()
    })
  })
})
