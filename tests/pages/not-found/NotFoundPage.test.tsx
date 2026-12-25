import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { NOT_FOUND_COPY } from '@/pages/not-found/constants/notFoundCopy'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

describe('NotFoundPage', () => {
  it('says the page is missing and links home', async () => {
    await renderWithRouter(<NotFoundPage />)
    expect(screen.getByRole('heading', { name: NOT_FOUND_COPY.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: NOT_FOUND_COPY.home })).toHaveAttribute('href', '/')
  })
})
