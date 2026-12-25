import { createBrowserHistory, createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDiscardGuard, type DiscardGuard } from '@/pages/tools/hooks/useDiscardGuard'
import { useSession } from '@/shared/stores/useSession'

let guard!: DiscardGuard
const Probe = () => {
  const current = useDiscardGuard()
  useEffect(() => {
    guard = current
  })
  return (
    <>
      <p>{current.isAsking ? 'asking' : 'quiet'}</p>
      <button type="button">asker</button>
    </>
  )
}

const mount = async (history = createMemoryHistory({ initialEntries: ['/'] })) => {
  const root = createRootRoute({ component: Outlet })
  const home = createRoute({ getParentRoute: () => root, path: '/', component: Probe })
  const away = createRoute({ getParentRoute: () => root, path: '/away', component: () => <p>away</p> })
  const router = createRouter({ routeTree: root.addChildren([home, away]), history })
  render(<RouterProvider router={router} />)
  await screen.findByText('quiet')
  return router
}
const navigate = (router: Awaited<ReturnType<typeof mount>>, to: '/' | '/away', search: Record<string, string> = {}) =>
  act(async () => void router.navigate({ to: to as never, search: search as never }))

beforeEach(() => useSession.getState().start({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() }))

describe('useDiscardGuard', () => {
  it('runs what throws the result away at once while nothing is unused', async () => {
    await mount()
    const action = vi.fn()
    act(() => guard.leave(action))
    expect(action).toHaveBeenCalledTimes(1)
    expect(guard.isAsking).toBe(false)
  })

  it('asks before running it while a result is unused, and runs it once agreed', async () => {
    await mount()
    const action = vi.fn()
    act(() => guard.markUnused())
    act(() => guard.leave(action))
    expect(action).not.toHaveBeenCalled()
    expect(screen.getByText('asking')).toBeInTheDocument()
    act(() => guard.discard())
    expect(action).toHaveBeenCalledTimes(1)
    expect(screen.getByText('quiet')).toBeInTheDocument()
    act(() => guard.leave(action))
    expect(action).toHaveBeenCalledTimes(2)
  })

  it('drops what it was going to do when the result is kept', async () => {
    await mount()
    const action = vi.fn()
    act(() => guard.markUnused())
    act(() => guard.leave(action))
    act(() => guard.keep())
    expect(screen.getByText('quiet')).toBeInTheDocument()
    expect(action).not.toHaveBeenCalled()
  })

  it('stops asking once the result was used', async () => {
    await mount()
    const action = vi.fn()
    act(() => guard.markUnused())
    act(() => guard.markUsed())
    act(() => guard.leave(action))
    expect(action).toHaveBeenCalledTimes(1)
  })

  it('asks before leaving the page, and stays when the result is kept', async () => {
    const router = await mount()
    act(() => guard.markUnused())
    await navigate(router, '/away')
    expect(await screen.findByText('asking')).toBeInTheDocument()
    act(() => guard.keep())
    await waitFor(() => expect(screen.getByText('quiet')).toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/')
  })

  it('leaves the page once the loss is agreed', async () => {
    const router = await mount()
    act(() => guard.markUnused())
    await navigate(router, '/away')
    await screen.findByText('asking')
    act(() => guard.discard())
    await waitFor(() => expect(router.state.location.pathname).toBe('/away'))
  })

  it('lets the page be left once the result was used', async () => {
    const router = await mount()
    act(() => guard.markUnused())
    act(() => guard.markUsed())
    await navigate(router, '/away')
    expect(router.state.location.pathname).toBe('/away')
  })

  it('stays quiet when only the search changes', async () => {
    const router = await mount()
    act(() => guard.markUnused())
    await navigate(router, '/', { q: 'x' })
    expect(screen.getByText('quiet')).toBeInTheDocument()
  })

  it('stays quiet when nobody is signed in', async () => {
    const router = await mount()
    act(() => guard.markUnused())
    act(() => useSession.setState({ session: null }))
    await navigate(router, '/away')
    expect(router.state.location.pathname).toBe('/away')
  })

  it('warns the browser before the tab closes while a result is unused', async () => {
    await mount(createBrowserHistory())
    const closing = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(closing()).toBe(false)
    act(() => guard.markUnused())
    expect(closing()).toBe(true)
    act(() => guard.markUsed())
    expect(closing()).toBe(false)
  })

  describe('returnFocus', () => {
    it('puts the focus back where it was when the question came up', async () => {
      await mount()
      const asker = screen.getByRole('button', { name: 'asker' })
      asker.focus()
      act(() => guard.markUnused())
      act(() => guard.leave(vi.fn()))
      screen.getByRole('button', { name: 'asker' }).blur()
      act(() => guard.returnFocus())
      expect(asker).toHaveFocus()
    })

    it('puts the focus on the dialog when the button is gone', async () => {
      await mount()
      const asker = document.createElement('button')
      document.body.append(asker)
      asker.focus()
      act(() => guard.markUnused())
      act(() => guard.leave(vi.fn()))
      const dialog = document.createElement('div')
      dialog.setAttribute('role', 'dialog')
      dialog.tabIndex = -1
      document.body.append(dialog)
      asker.remove()
      act(() => guard.returnFocus())
      expect(dialog).toHaveFocus()
      dialog.remove()
    })

    it('puts the focus on the dialog when nothing had it', async () => {
      await mount()
      document.body.focus()
      act(() => guard.markUnused())
      act(() => guard.leave(vi.fn()))
      const dialog = document.createElement('div')
      dialog.setAttribute('role', 'dialog')
      dialog.tabIndex = -1
      document.body.append(dialog)
      act(() => guard.returnFocus())
      expect(dialog).toHaveFocus()
      dialog.remove()
    })

    it('does nothing when there is nowhere to put the focus', async () => {
      await mount()
      expect(() => act(() => guard.returnFocus())).not.toThrow()
    })
  })
})
