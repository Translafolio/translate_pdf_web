import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { expect } from 'vitest'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import { createQueryWrapper } from './queryWrapper'

/**
 * Renders `ui` inside a router at `url` and a fresh query client, once the router has
 * loaded. Links in it build real hrefs; the router has only this one route.
 */
export const renderWithRouter = async (ui: ReactElement, url = '/') => {
  const { queryClient } = createQueryWrapper()
  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: [url] }) })
  const result = render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>,
  )
  await waitFor(() => expect(router.state.status).toBe('idle'))
  return { ...result, router, queryClient }
}
