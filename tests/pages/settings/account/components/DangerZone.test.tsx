import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DangerZone from '@/pages/settings/account/components/DangerZone'
import { ACCOUNT_COPY } from '@/pages/settings/account/constants/accountCopy'

const seen = vi.hoisted(() => ({ dialog: undefined as unknown }))
vi.mock('@/pages/settings/account/components/DeleteAccountDialog', () => ({
  default: (props: object) => {
    seen.dialog = props
    return null
  },
}))
const dialog = () => seen.dialog as { open: boolean; onClose: () => void }

beforeEach(() => {
  seen.dialog = undefined
})

describe('DangerZone', () => {
  it('says what deleting the account removes', () => {
    render(<DangerZone />)
    expect(screen.getByRole('heading', { name: ACCOUNT_COPY.danger })).toBeInTheDocument()
    expect(screen.getByText(ACCOUNT_COPY.deleteText)).toBeInTheDocument()
    expect(dialog().open).toBe(false)
  })

  it('opens the confirmation, and closes it again', async () => {
    render(<DangerZone />)
    await userEvent.click(screen.getByRole('button', { name: ACCOUNT_COPY.deleteButton }))
    expect(dialog().open).toBe(true)
    dialog().onClose()
    await vi.waitFor(() => expect(dialog().open).toBe(false))
  })
})
