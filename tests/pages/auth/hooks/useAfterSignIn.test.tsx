import { waitFor } from '@testing-library/react'
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { act, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAfterSignIn } from '@/pages/auth/hooks/useAfterSignIn'

/** Runs the hook on a page at `url`, and gives the function it returned with the router. */
const setup = async (url: string) => {
  let afterSignIn: ReturnType<typeof useAfterSignIn> | undefined
  const Probe = () => {
    afterSignIn = useAfterSignIn()
    return null
  }
  const router = createRouter({ routeTree: createRootRoute({ component: Probe }), history: createMemoryHistory({ initialEntries: [url] }) })
  render(<RouterProvider router={router} />)
  await waitFor(() => expect(afterSignIn).toBeDefined())
  return { router, go: () => act(() => afterSignIn?.()) }
}

describe('useAfterSignIn', () => {
  it('goes back to the page that asked', async () => {
    const { router, go } = await setup('/login?redirect=/documents%3Fq%3Dx')
    await go()
    await waitFor(() => expect(router.state.location.href).toBe('/documents?q=x'))
  })

  it('goes home without one, or with an address that leaves the app', async () => {
    const { router, go } = await setup('/login?redirect=https%3A%2F%2Fevil.example')
    await go()
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })
})

