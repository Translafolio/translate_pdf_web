import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ACCOUNT_COPY } from '@/pages/settings/account/constants/accountCopy'
import AccountSettingsPage from '@/pages/settings/account/AccountSettingsPage'

vi.mock('@/pages/settings/account/components/ProfileCard', () => ({ default: () => <p>profile card</p> }))
vi.mock('@/pages/settings/account/components/SecurityCard', () => ({ default: () => <p>security card</p> }))
vi.mock('@/pages/settings/account/components/DangerZone', () => ({ default: () => <p>danger zone</p> }))

describe('AccountSettingsPage', () => {
  it('has a title, the profile, the security card and the danger zone', () => {
    render(<AccountSettingsPage />)
    expect(screen.getByRole('heading', { level: 1, name: ACCOUNT_COPY.title })).toBeInTheDocument()
    expect(screen.getByText(ACCOUNT_COPY.description)).toBeInTheDocument()
    expect(screen.getByText('profile card')).toBeInTheDocument()
    expect(screen.getByText('security card')).toBeInTheDocument()
    expect(screen.getByText('danger zone')).toBeInTheDocument()
  })
})
