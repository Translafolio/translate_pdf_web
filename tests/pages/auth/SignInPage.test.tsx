import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import SignInPage from '@/pages/auth/SignInPage'

describe('SignInPage', () => {
  it('is the sign-in form', async () => {
    await renderWithRouter(<SignInPage />)
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
  })
})
