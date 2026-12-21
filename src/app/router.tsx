import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router'
import RootLayout from './RootLayout'
import HomePage from '../pages/home/HomePage'

const rootRoute = createRootRoute({ component: RootLayout })

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

/**
 * Dev-only UI kit. The route is created inside the static DEV branch so that
 * production builds drop it and its chunk entirely.
 */
const devRoutes = import.meta.env.DEV
  ? [
      createRoute({
        getParentRoute: () => rootRoute,
        path: '/_kit',
        component: lazyRouteComponent(() => import('../pages/kit/KitPage')),
      }),
    ]
  : []

const routeTree = rootRoute.addChildren([homeRoute, ...devRoutes])

export const router = createRouter({ routeTree, defaultPreload: 'intent' })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
