import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { render, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { expect } from 'vitest'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import { createQueryWrapper } from './queryWrapper'

export type PageOptions = {
  /** The route the page is on, such as `/documents/$fileId`. It sits in the app's `app` layout route, as in the real tree. */
  path: string
  /** The address to start at; the route's path when not given. */
  url?: string
  /** Addresses visited before this one, so the page can go back. */
  before?: string[]
  /** Reads the address's search the way the real route does (see `@/app/searchParams`). */
  validateSearch?: (search: Record<string, unknown>) => Record<string, unknown>
}

/**
 * Renders one page on a route of its own, so the hooks that read its address work (`useParams`,
 * `useSearch`) and nothing else of the app loads. Other addresses it navigates to are not routes
 * here: read `router.state.location` to see where it went.
 */
export const renderPage = async (page: ReactElement, { path, url = path, before = [], validateSearch }: PageOptions) => {
  const { queryClient } = createQueryWrapper()
  const rootRoute = createRootRoute({ component: Outlet })
  const appRoute = createRoute({ getParentRoute: () => rootRoute, id: 'app', component: Outlet })
  const pageRoute = createRoute({ getParentRoute: () => appRoute, path, validateSearch, component: () => page })
  const router = createRouter({
    routeTree: rootRoute.addChildren([appRoute.addChildren([pageRoute])]),
    history: createMemoryHistory({ initialEntries: [...before, url], initialIndex: before.length }),
  })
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
