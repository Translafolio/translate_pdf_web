import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { UI_LABELS } from '@/shared/constants/uiLabels'
import PasswordField from '@/shared/components/ui/PasswordField'

describe('PasswordField', () => {
  it('shows or hides a password on demand', async () => {
    render(<PasswordField label="Password" />)
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: UI_LABELS.showPassword }))
    expect(input).toHaveAttribute('type', 'text')
    await userEvent.click(screen.getByRole('button', { name: UI_LABELS.hidePassword }))
    expect(input).toHaveAttribute('type', 'password')
  })
})
