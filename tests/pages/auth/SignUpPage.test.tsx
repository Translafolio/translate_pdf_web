import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import SignUpPage from '@/pages/auth/SignUpPage'

describe('SignUpPage', () => {
  it('is the sign-up form', async () => {
    await renderWithRouter(<SignUpPage />)
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })
})
