import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { Failure } from '@support/mockApi'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'
import SignUpForm from '@/pages/auth/components/SignUpForm'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { useSession } from '@/shared/stores/useSession'

const session = { expires_at: '2999-01-01T00:00:00Z' }

/** Answers `POST /sessions` and `POST /users`; a Failure is the error response. */
const mockPost = ({ sessions = session as unknown, users = {} as unknown } = {}) =>
  spyApi('POST').mockImplementation((path) => {
    const answer = path === '/sessions' ? sessions : users
    return answer instanceof Failure ? apiFailed(answer.status, answer.code, answer.details) : apiOk(answer)
  })

const open = () => renderPage(<SignUpForm />, { path: '/register' })
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)
const fillIn = async (password = 'a-long-password', confirm = password) => {
  await type('Username', 'jose')
  await type('Email', 'jose@example.com')
  await type('Password', password)
  await type('Confirm password', confirm)
}
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Create account' }))

beforeEach(() => {
  localStorage.clear()
  useSession.setState({ session: null, endReason: null })
})

describe('SignUpForm', () => {
  it('checks the form before creating anything', async () => {
    const post = mockPost()
    await open()
    await type('Username', '-')
    await type('Password', 'short')
    await type('Confirm password', 'other')
    await submit()
    expect(await screen.findByText('Use at least 3 characters.')).toBeInTheDocument()
    expect(screen.getByText('Enter your email.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 12 characters.')).toBeInTheDocument()
    expect(screen.getByText("The passwords don't match.")).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('creates the account, signs in and goes home', async () => {
    const post = mockPost()
    const { router } = await open()
    await fillIn()
    await submit()
    await waitFor(() => expect(useSession.getState().session).not.toBeNull())
    expect(post).toHaveBeenCalledWith('/users', { body: { username: 'jose', email: 'jose@example.com', password: 'a-long-password' } })
    expect(post).toHaveBeenCalledWith('/sessions', { body: { username: 'jose', password: 'a-long-password' } })
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('says the account exists when signing in right after fails', async () => {
    mockPost({ sessions: new Failure(500) })
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText('Your account is ready')).toBeInTheDocument()
    expect(screen.getByText(/couldn't sign you in:/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(2)
    expect(useSession.getState().session).toBeNull()
  })

  it('marks a taken username and a taken email', async () => {
    mockPost({ users: new Failure(409, 'username_taken') })
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText(PROBLEM_MESSAGES.username_taken)).toBeInTheDocument()
    mockPost({ users: new Failure(409, 'email_taken') })
    await submit()
    expect(await screen.findByText(PROBLEM_MESSAGES.email_taken)).toBeInTheDocument()
  })

  it('puts the API field errors under their fields', async () => {
    mockPost({ users: new Failure(422, 'validation_failed', { errors: [{ field: 'email', message: 'Not an email.' }] }) })
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText('Not an email.')).toBeInTheDocument()
    expect(screen.queryByText("Couldn't create your account")).not.toBeInTheDocument()
  })

  it('shows any other failure in an alert, and clears it on the next try', async () => {
    mockPost({ users: new Failure(500) })
    await open()
    await fillIn()
    await submit()
    expect(await screen.findByText("Couldn't create your account")).toBeInTheDocument()
    mockPost()
    await submit()
    await waitFor(() => expect(screen.queryByText("Couldn't create your account")).not.toBeInTheDocument())
  })

  it('links to the sign-in page', async () => {
    await open()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })
})
