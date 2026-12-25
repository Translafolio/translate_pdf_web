import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeleteAccountDialog from '@/pages/settings/account/components/DeleteAccountDialog'
import { ACCOUNT_COPY, PASSWORD_ERRORS } from '@/pages/settings/account/constants/accountCopy'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { useSession } from '@/shared/stores/useSession'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const show = (open = true) => {
  const onClose = vi.fn()
  const view = render(<DeleteAccountDialog open={open} onClose={onClose} />, { wrapper: createQueryWrapper().wrapper })
  return { onClose, ...view }
}
const confirm = async (password = 'my-password') => {
  await screen.findByRole('dialog')
  if (password) await userEvent.type(screen.getByLabelText(ACCOUNT_COPY.password), password)
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: ACCOUNT_COPY.confirm }))
}

beforeEach(() => useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() }))

describe('DeleteAccountDialog', () => {
  it('stays closed, without its form', () => {
    show(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks for the password', async () => {
    show()
    expect(await screen.findByRole('dialog', { name: ACCOUNT_COPY.dialogTitle })).toBeInTheDocument()
    expect(screen.getByText(ACCOUNT_COPY.dialogText)).toBeInTheDocument()
    expect(screen.getByLabelText(ACCOUNT_COPY.password)).toBeInTheDocument()
  })

  it('deletes the account with the password, which ends the session', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk(undefined))
    show()
    await confirm()
    await vi.waitFor(() => expect(useSession.getState().endReason).toBe('deleted'))
    expect(post).toHaveBeenCalledWith('/users/me/delete', { body: { password: 'my-password' } })
  })

  it('does not send an empty password', async () => {
    const post = spyApi('POST')
    show()
    await confirm('')
    expect(await screen.findByText(PASSWORD_ERRORS.passwordRequired)).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('marks the password when it is wrong', async () => {
    spyApi('POST').mockReturnValue(apiFailed(401, 'invalid_login'))
    show()
    await confirm()
    expect(await screen.findByText(PROBLEM_MESSAGES.invalid_login)).toBeInTheDocument()
    expect(screen.queryByText(ACCOUNT_COPY.failed)).not.toBeInTheDocument()
  })

  it('shows any other failure above the form, including one from outside the API, and keeps the account', async () => {
    const post = spyApi('POST').mockReturnValue(apiFailed(500))
    show()
    await confirm()
    expect(await screen.findByText(ACCOUNT_COPY.failed)).toBeInTheDocument()
    expect(useSession.getState().session).not.toBeNull()
    post.mockRejectedValue(new Error('offline'))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: ACCOUNT_COPY.confirm }))
    await vi.waitFor(() => expect(post).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(ACCOUNT_COPY.failed)).toBeInTheDocument()
  })

  it('cancels without deleting, forgetting the failure, and closes on Escape', async () => {
    const post = spyApi('POST').mockReturnValue(apiFailed(500))
    const { onClose } = show()
    await confirm()
    await screen.findByText(ACCOUNT_COPY.failed)
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.cancel }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(ACCOUNT_COPY.failed)).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(post).toHaveBeenCalledTimes(1)
  })
})
