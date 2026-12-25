import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createQueryWrapper } from '@support/queryWrapper'
import RootLayout from '@/app/RootLayout'

vi.mock('@/app/SessionSync', () => ({ default: () => <p>session sync</p> }))

describe('RootLayout', () => {
  it('keeps the session in sync around the page of the route', async () => {
    const { queryClient } = createQueryWrapper()
    const rootRoute = createRootRoute({ component: RootLayout })
    const page = createRoute({ getParentRoute: () => rootRoute, path: '/', component: () => <p>the page</p> })
    const router = createRouter({ routeTree: rootRoute.addChildren([page]), history: createMemoryHistory() })
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
    expect(await screen.findByText('the page')).toBeInTheDocument()
    expect(screen.getByText('session sync')).toBeInTheDocument()
  })
})
