import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SecurityCard from '@/pages/settings/account/components/SecurityCard'
import { ACCOUNT_COPY } from '@/pages/settings/account/constants/accountCopy'
import { useSession } from '@/shared/stores/useSession'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const seen = vi.hoisted(() => ({ dialog: undefined as unknown }))
vi.mock('@/pages/settings/account/components/ChangePasswordDialog', () => ({
  default: (props: object) => {
    seen.dialog = props
    return null
  },
}))
const dialog = () => seen.dialog as { open: boolean; onClose: () => void; onChanged: () => void }
const show = () => render(<SecurityCard />, { wrapper: createQueryWrapper().wrapper })

beforeEach(() => {
  seen.dialog = undefined
  useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })
})

describe('SecurityCard', () => {
  it('offers to change the password and to sign out everywhere', () => {
    show()
    expect(screen.getByRole('heading', { name: ACCOUNT_COPY.security })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ACCOUNT_COPY.passwordButton })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: ACCOUNT_COPY.everywhereButton })).toBeInTheDocument()
    expect(dialog().open).toBe(false)
  })

  it('opens the password dialog, and closes it again', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.passwordButton }))
    expect(dialog().open).toBe(true)
    act(() => dialog().onClose())
    expect(dialog().open).toBe(false)
  })

  it('says the password changed, until the dialog opens again', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.passwordButton }))
    expect(screen.queryByText(ACCOUNT_COPY.passwordChanged)).not.toBeInTheDocument()
    act(() => dialog().onChanged())
    expect(screen.getByText(ACCOUNT_COPY.passwordChanged)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.passwordButton }))
    expect(screen.queryByText(ACCOUNT_COPY.passwordChanged)).not.toBeInTheDocument()
  })

  it('signs out everywhere', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    show()
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.everywhereButton }))
    await vi.waitFor(() => expect(useSession.getState().endReason).toBe('signed_out_everywhere'))
    expect(del).toHaveBeenCalledWith('/sessions')
  })

  it('says when signing out everywhere failed, and stays signed in', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(500))
    show()
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.everywhereButton }))
    expect(await screen.findByText(ACCOUNT_COPY.everywhereFailed)).toBeInTheDocument()
    expect(useSession.getState().session).not.toBeNull()
  })
})
