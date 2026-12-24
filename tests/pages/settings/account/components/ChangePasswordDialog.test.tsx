import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ChangePasswordDialog from '@/pages/settings/account/components/ChangePasswordDialog'
import { ACCOUNT_COPY, PASSWORD_ERRORS } from '@/pages/settings/account/constants/accountCopy'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const show = (open = true) => {
  const handlers = { onClose: vi.fn(), onChanged: vi.fn() }
  const view = render(<ChangePasswordDialog open={open} {...handlers} />, { wrapper: createQueryWrapper().wrapper })
  return { ...handlers, ...view }
}
const type = async (label: string, text: string) => {
  if (text) await userEvent.type(screen.getByLabelText(label), text)
}
const change = async (current = 'old-password', next = 'new-long-password', again = next) => {
  await screen.findByRole('dialog')
  await type(ACCOUNT_COPY.currentPassword, current)
  await type(ACCOUNT_COPY.newPassword, next)
  await type(ACCOUNT_COPY.confirmPassword, again)
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: ACCOUNT_COPY.passwordConfirm }))
}

describe('ChangePasswordDialog', () => {
  it('stays closed, without its form', () => {
    show(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks for the current password and, twice, for the new one', async () => {
    show()
    expect(await screen.findByRole('dialog', { name: ACCOUNT_COPY.passwordTitle })).toBeInTheDocument()
    expect(screen.getByText(ACCOUNT_COPY.passwordDialogText)).toBeInTheDocument()
    expect(screen.getByLabelText(ACCOUNT_COPY.currentPassword)).toBeInTheDocument()
    expect(screen.getByLabelText(ACCOUNT_COPY.newPassword)).toBeInTheDocument()
    expect(screen.getByLabelText(ACCOUNT_COPY.confirmPassword)).toBeInTheDocument()
  })

  it('changes the password, says so and closes', async () => {
    const put = spyApi('PUT').mockReturnValue(apiOk(undefined))
    const { onChanged, onClose } = show()
    await change()
    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(put).toHaveBeenCalledWith('/users/me/password', { body: { current_password: 'old-password', new_password: 'new-long-password' } })
  })

  it('checks the form before sending', async () => {
    const put = spyApi('PUT')
    show()
    await change('', 'short', 'other')
    expect(await screen.findByText(PASSWORD_ERRORS.passwordRequired)).toBeInTheDocument()
    expect(screen.getByText('Use at least 12 characters.')).toBeInTheDocument()
    expect(screen.getByText("The passwords don't match.")).toBeInTheDocument()
    expect(put).not.toHaveBeenCalled()
  })

  it('marks the current password when it is wrong, and stays open', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(401, 'invalid_login'))
    const { onChanged, onClose } = show()
    await change()
    expect(await screen.findByText(PASSWORD_ERRORS.wrongPassword)).toBeInTheDocument()
    expect(screen.queryByText(ACCOUNT_COPY.passwordFailed)).not.toBeInTheDocument()
    expect(onChanged).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows any other failure above the form, including one from outside the API', async () => {
    const put = spyApi('PUT').mockReturnValue(apiFailed(500))
    show()
    await change()
    expect(await screen.findByText(ACCOUNT_COPY.passwordFailed)).toBeInTheDocument()
    put.mockRejectedValue(new Error('offline'))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: ACCOUNT_COPY.passwordConfirm }))
    await waitFor(() => expect(put).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(ACCOUNT_COPY.passwordFailed)).toBeInTheDocument()
  })

  it('forgets the failure on Cancel, and closes on Escape', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(500))
    const { onClose } = show()
    await change()
    await screen.findByText(ACCOUNT_COPY.passwordFailed)
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.cancel }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(ACCOUNT_COPY.passwordFailed)).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
