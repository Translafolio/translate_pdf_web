import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { ROUTE_ERROR_COPY } from '@/pages/route-error/constants/routeErrorCopy'
import RouteErrorPage from '@/pages/route-error/RouteErrorPage'

describe('RouteErrorPage', () => {
  it('offers home and a reload', async () => {
    const reload = vi.fn()
    vi.spyOn(window, 'location', 'get').mockReturnValue({ ...window.location, reload } as Location)
    await renderWithRouter(<RouteErrorPage />)
    expect(screen.getByRole('alert')).toHaveTextContent(ROUTE_ERROR_COPY.title)
    expect(screen.getByRole('link', { name: ROUTE_ERROR_COPY.home })).toHaveAttribute('href', '/')
    await userEvent.click(screen.getByRole('button', { name: ROUTE_ERROR_COPY.reload }))
    expect(reload).toHaveBeenCalledOnce()
  })
})
