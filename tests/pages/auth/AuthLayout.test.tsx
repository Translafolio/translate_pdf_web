import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AuthLayout from '@/pages/auth/AuthLayout'
import { APP_NAME } from '@/shared/constants/app'

describe('AuthLayout', () => {
  it('shows the logo above the page of the route', async () => {
    const rootRoute = createRootRoute()
    const layout = createRoute({ getParentRoute: () => rootRoute, id: 'auth', component: AuthLayout })
    const page = createRoute({ getParentRoute: () => layout, path: '/', component: () => <p>the form</p> })
    const router = createRouter({ routeTree: rootRoute.addChildren([layout.addChildren([page])]), history: createMemoryHistory() })
    render(<RouterProvider router={router} />)
    expect(await screen.findByText('the form')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent(APP_NAME)
  })
})
