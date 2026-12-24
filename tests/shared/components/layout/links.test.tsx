import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PanelLink, RailLink, TabLink } from '@/shared/components/layout/links'

const renderAt = async (url: string, ui: React.ReactElement) => {
  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({
    routeTree: rootRoute.addChildren([createRoute({ getParentRoute: () => rootRoute, path: '/tools' })]),
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findAllByRole('link')
}

describe('RailLink, PanelLink and TabLink', () => {
  it('link to a route, with the look of their place in the shell', async () => {
    await renderAt(
      '/tools',
      <>
        <RailLink to="/tools" label="Rail" icon={<svg />} />
        <PanelLink to="/tools" icon={<svg />}>Panel</PanelLink>
        <TabLink to="/tools" icon={<svg />}>Tab</TabLink>
      </>,
    )
    for (const name of ['Rail', 'Panel', 'Tab']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/tools')
    }
    expect(screen.getByRole('link', { name: 'Tab' })).toHaveAttribute('aria-current', 'page')
  })
})
