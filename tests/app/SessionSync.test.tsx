import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { act, render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeJob } from '@support/factories'
import SessionSync from '@/app/SessionSync'
import { useJobs } from '@/shared/stores/useJobs'
import { useSession } from '@/shared/stores/useSession'
import { notifyUnauthorized } from '@/shared/utils/api/apiClient'
import { storedSession } from '@/shared/utils/storage/storedSession'

const future = (ms: number) => new Date(Date.now() + ms).toISOString()
const storageEvent = (key: string | null) => window.dispatchEvent(new StorageEvent('storage', { key }))

/** SessionSync beside a page for each address it sends people to. */
const renderSync = async (url: string, { signedIn = true } = {}) => {
  useSession.setState({ session: signedIn ? { expiresAt: future(60_000) } : null, endReason: null })
  const queryClient = new QueryClient()
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <SessionSync />
        <Outlet />
      </>
    ),
  })
  const pages = ['/', '/login', '/register', '/storage'].map((path) =>
    createRoute({ getParentRoute: () => rootRoute, path, component: () => <p>{path}</p> }),
  )
  const router = createRouter({ routeTree: rootRoute.addChildren(pages), history: createMemoryHistory({ initialEntries: [url] }) })
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  await waitFor(() => expect(router.state.status).toBe('idle'))
  return { ...result, router, queryClient }
}

const pathname = (router: { state: { location: { pathname: string } } }) => router.state.location.pathname

beforeEach(() => localStorage.clear())
afterEach(() => vi.useRealTimers())

describe('SessionSync', () => {
  describe('other tabs', () => {
    it('moves a visitor of the sign-in page home when another tab signs in', async () => {
      const { router } = await renderSync('/login', { signedIn: false })
      storedSession.set({ expiresAt: future(60_000) })
      act(() => storageEvent(storedSession.key))
      await waitFor(() => expect(pathname(router)).toBe('/'))
      expect(useSession.getState().session).not.toBeNull()
    })

    it('reads the session again when storage is cleared', async () => {
      const { router } = await renderSync('/login', { signedIn: false })
      storedSession.set({ expiresAt: future(60_000) })
      act(() => storageEvent(null))
      await waitFor(() => expect(pathname(router)).toBe('/'))
    })

    it('keeps a signed-in visitor where they are', async () => {
      storedSession.set({ expiresAt: future(60_000) })
      const { router } = await renderSync('/storage')
      act(() => storageEvent(storedSession.key))
      expect(pathname(router)).toBe('/storage')
    })

    it('ignores other keys', async () => {
      const { router } = await renderSync('/login', { signedIn: false })
      storedSession.set({ expiresAt: future(60_000) })
      act(() => storageEvent('other'))
      expect(useSession.getState().session).toBeNull()
      expect(pathname(router)).toBe('/login')
    })

    it('signs out when another tab did', async () => {
      storedSession.set({ expiresAt: future(60_000) })
      const { router } = await renderSync('/storage')
      storedSession.clear()
      act(() => storageEvent(storedSession.key))
      await waitFor(() => expect(pathname(router)).toBe('/login'))
      expect(router.state.location.search).toEqual({})
      expect(useSession.getState().endReason).toBe('signed_out')
    })

    it('stops listening once it is gone', async () => {
      const remove = vi.spyOn(window, 'removeEventListener')
      const { unmount } = await renderSync('/login', { signedIn: false })
      unmount()
      expect(remove).toHaveBeenCalledWith('storage', expect.any(Function))
    })
  })

  describe('the server refusing the session', () => {
    it('ends the session and remembers where the visitor was', async () => {
      storedSession.set({ expiresAt: future(60_000) })
      const { router } = await renderSync('/storage?sort=name')
      act(() => notifyUnauthorized())
      await waitFor(() => expect(pathname(router)).toBe('/login'))
      expect(router.state.location.search).toEqual({ redirect: '/storage?sort=name' })
      expect(useSession.getState().endReason).toBe('expired')
    })

    it('does nothing when nobody is signed in', async () => {
      await renderSync('/login', { signedIn: false })
      act(() => notifyUnauthorized())
      expect(useSession.getState().endReason).toBeNull()
    })
  })

  describe('expiry', () => {
    it('ends the session when it expires while the app is open', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const { router } = await renderSync('/storage')
      act(() => useSession.setState({ session: { expiresAt: future(5_000) } }))
      await act(() => vi.advanceTimersByTimeAsync(4_000))
      expect(useSession.getState().session).not.toBeNull()
      await act(() => vi.advanceTimersByTimeAsync(1_500))
      await waitFor(() => expect(pathname(router)).toBe('/login'))
      expect(useSession.getState().endReason).toBe('expired')
    })

    it('ends at once a session that is already over', async () => {
      const { router } = await renderSync('/storage')
      act(() => useSession.setState({ session: { expiresAt: '2000-01-01T00:00:00Z' } }))
      await waitFor(() => expect(pathname(router)).toBe('/login'))
    })

    it('waits in steps for an expiry too far away for one timer', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const forty = 40 * 24 * 60 * 60 * 1000
      await renderSync('/storage')
      act(() => useSession.setState({ session: { expiresAt: future(forty) } }))
      await act(() => vi.advanceTimersByTimeAsync(2 ** 31 - 1))
      expect(useSession.getState().session).not.toBeNull()
      await act(() => vi.advanceTimersByTimeAsync(forty - (2 ** 31 - 1) + 1_000))
      expect(useSession.getState().session).toBeNull()
    })

    it('stops waiting when the session changes', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const clear = vi.spyOn(window, 'clearTimeout')
      await renderSync('/storage')
      act(() => useSession.setState({ session: { expiresAt: future(60_000) } }))
      clear.mockClear()
      act(() => useSession.setState({ session: { expiresAt: future(120_000) } }))
      expect(clear).toHaveBeenCalled()
    })
  })

  describe('when the session ends', () => {
    it('drops the account’s data and the jobs, and goes to sign-in', async () => {
      useJobs.getState().add(makeJob())
      const { router, queryClient } = await renderSync('/storage')
      const clear = vi.spyOn(queryClient, 'clear')
      act(() => useSession.getState().end('signed_out'))
      await waitFor(() => expect(pathname(router)).toBe('/login'))
      expect(clear).toHaveBeenCalled()
      expect(useJobs.getState().jobs).toEqual([])
      expect(router.state.location.search).toEqual({})
    })

    it('stays on the sign-in page', async () => {
      const { router, queryClient } = await renderSync('/login', { signedIn: false })
      const clear = vi.spyOn(queryClient, 'clear')
      act(() => useSession.setState({ session: { expiresAt: future(60_000) } }))
      act(() => useSession.getState().end('signed_out'))
      expect(clear).toHaveBeenCalled()
      expect(pathname(router)).toBe('/login')
    })

    it('does nothing when a session starts', async () => {
      const { queryClient } = await renderSync('/login', { signedIn: false })
      const clear = vi.spyOn(queryClient, 'clear')
      act(() => useSession.setState({ session: { expiresAt: future(60_000) } }))
      expect(clear).not.toHaveBeenCalled()
    })
  })
})
