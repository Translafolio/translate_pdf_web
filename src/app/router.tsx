import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
  type RouterHistory,
} from '@tanstack/react-router'
import type { ComponentType } from 'react'
import { useSession } from '../shared/stores/useSession'
import { safeRedirect } from '../shared/utils/safeRedirect'
import AuthLayout from '../pages/auth/AuthLayout'
import NotFoundPage from '../pages/not-found/NotFoundPage'
import RouteErrorPage from '../pages/route-error/RouteErrorPage'
import RootLayout from './RootLayout'
import {
  validateActivitySearch,
  validateStorageSearch,
  validateDashboardSearch,
  validateDocumentsSearch,
  validateOcrSearch,
  validateWorkspaceSearch,
  validateSignInSearch,
  validateTranslateSearch,
} from './searchParams'

const isSignedIn = () => useSession.getState().session !== null

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage })

/** Signed-out pages. A signed-in visitor goes where they were headed, or home. */
const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth',
  component: AuthLayout,
  beforeLoad: ({ search }) => {
    if (!isSignedIn()) return
    const target = safeRedirect((search as { redirect?: unknown }).redirect) ?? '/'
    throw redirect({ href: target, replace: true })
  },
})

const signInRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/login',
  validateSearch: validateSignInSearch,
  // Forms pull in zod and react-hook-form: load them only when signing in.
  component: lazyRouteComponent(() => import('../pages/auth/SignInPage')),
})

const signUpRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/register',
  component: lazyRouteComponent(() => import('../pages/auth/SignUpPage')),
})

const forgotPasswordRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/forgot-password',
  component: lazyRouteComponent(() => import('../pages/auth/ForgotPasswordPage')),
})

const resetPasswordRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/reset-password',
  component: lazyRouteComponent(() => import('../pages/auth/ResetPasswordPage')),
})

/** Signed-in pages inside the app shell. Others are sent to sign in first. */
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'app',
  component: lazyRouteComponent(() => import('../shared/components/layout/AppShell')),
  beforeLoad: ({ location }) => {
    if (isSignedIn()) return
    throw redirect({ to: '/login', search: { redirect: location.href }, replace: true })
  },
})

/** A page loaded on first visit, so the first screen only downloads what it shows. */
const appChild = <const Path extends string>(path: Path, load: () => Promise<{ default: ComponentType }>) =>
  createRoute({ getParentRoute: () => appRoute, path, component: lazyRouteComponent(load) })

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/',
  validateSearch: validateDashboardSearch,
  component: lazyRouteComponent(() => import('../pages/dashboard/DashboardPage')),
})
const activityRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/activity',
  validateSearch: validateActivitySearch,
  component: lazyRouteComponent(() => import('../pages/activity/ActivityPage')),
})
const documentsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/documents',
  validateSearch: validateDocumentsSearch,
  component: lazyRouteComponent(() => import('../pages/documents/DocumentsPage')),
})
const documentRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/documents/$fileId',
  component: lazyRouteComponent(() => import('../pages/document/DocumentOverviewPage')),
})
const runRoute = appChild('/documents/$fileId/runs/$runId', () => import('../pages/run/RunPage'))
const workspaceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/documents/$fileId/view',
  validateSearch: validateWorkspaceSearch,
  component: lazyRouteComponent(() => import('../pages/workspace/WorkspacePage')),
})
const translateRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/translate',
  validateSearch: validateTranslateSearch,
  component: lazyRouteComponent(() => import('../pages/translate/TranslatePage')),
})
const storageRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/storage',
  validateSearch: validateStorageSearch,
  component: lazyRouteComponent(() => import('../pages/storage/StoragePage')),
})
const toolsRoute = appChild('/tools', () => import('../pages/tools/ToolsPage'))
const ocrRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/tools/ocr',
  validateSearch: validateOcrSearch,
  component: lazyRouteComponent(() => import('../pages/tools/ocr/OcrPage')),
})
const extractionRoute = appChild('/tools/ocr/$extractionId', () => import('../pages/tools/ocr/ExtractionPage'))
const imagesToPdfRoute = appChild('/tools/images-to-pdf', () => import('../pages/tools/images-to-pdf/ImagesToPdfPage'))
const pdfToolsRoute = appChild('/tools/pdf', () => import('../pages/tools/pdf/PdfToolsPage'))
const modelsRoute = appChild('/models', () => import('../pages/models/ModelsPage'))
const settingsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/settings',
  beforeLoad: () => {
    throw redirect({ to: '/settings/account', replace: true })
  },
})
/** Models were a settings page before; old links still work. */
const oldModelsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: '/settings/models',
  beforeLoad: () => {
    throw redirect({ to: '/models', replace: true })
  },
})
const accountRoute = appChild('/settings/account', () => import('../pages/settings/account/AccountSettingsPage'))

const routeTree = rootRoute.addChildren([
  authRoute.addChildren([signInRoute, signUpRoute, forgotPasswordRoute, resetPasswordRoute]),
  appRoute.addChildren([
    dashboardRoute,
    documentsRoute,
    documentRoute,
    runRoute,
    workspaceRoute,
    translateRoute,
    activityRoute,
    storageRoute,
    toolsRoute,
    ocrRoute,
    extractionRoute,
    imagesToPdfRoute,
    pdfToolsRoute,
    modelsRoute,
    settingsRoute,
    oldModelsRoute,
    accountRoute,
  ]),
])

/** The app's router. Tests pass a memory history to start at any address. */
export const createAppRouter = (history?: RouterHistory) =>
  createRouter({ routeTree, history, defaultPreload: 'intent', defaultErrorComponent: RouteErrorPage })

export const router = createAppRouter()

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
