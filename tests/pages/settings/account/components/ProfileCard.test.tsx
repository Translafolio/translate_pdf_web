import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import ProfileCard from '@/pages/settings/account/components/ProfileCard'
import { ACCOUNT_COPY } from '@/pages/settings/account/constants/accountCopy'
import { useSession } from '@/shared/stores/useSession'
import { Failure, mockGet } from '@support/mockApi'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const user = { id: 'user-1', username: 'jose', email: 'jose@example.com', created_at: '2026-03-04T10:00:00Z' }
const show = () => render(<ProfileCard />, { wrapper: createQueryWrapper().wrapper })

beforeEach(() => {
  mockGet({ '/users/me': user })
  useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })
})

describe('ProfileCard', () => {
  it('shows the username, email and when the account was made', async () => {
    show()
    const profile = (await screen.findByRole('heading', { level: 2, name: 'jose' })).closest('section') as HTMLElement
    expect(within(profile).getByText('jose@example.com')).toBeInTheDocument()
    expect(within(profile).getByText('Mar 4, 2026')).toHaveAttribute('datetime', user.created_at)
    expect(within(profile).getAllByText('jose')).toHaveLength(2)
  })

  it('shows a placeholder while it loads', () => {
    mockGet({ '/users/me': () => new Promise(() => undefined) })
    show()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ACCOUNT_COPY.signOut })).not.toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    mockGet({ '/users/me': new Failure(500) })
    show()
    expect(await screen.findByText(ACCOUNT_COPY.profileFailed)).toBeInTheDocument()
    mockGet({ '/users/me': user })
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.retry }))
    expect(await screen.findByRole('heading', { level: 2, name: 'jose' })).toBeInTheDocument()
  })

  it('signs out of this browser', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    show()
    await userEvent.click(await screen.findByRole('button', { name: ACCOUNT_COPY.signOut }))
    await waitFor(() => expect(useSession.getState().endReason).toBe('signed_out'))
    expect(del).toHaveBeenCalledWith('/sessions/current')
  })
})
