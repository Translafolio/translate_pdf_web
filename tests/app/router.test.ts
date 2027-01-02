import { createMemoryHistory } from '@tanstack/react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { createAppRouter } from '@/app/router'
import { useSession } from '@/shared/stores/useSession'

/** Loads the router at an address, as a signed-in visitor unless told otherwise. */
const open = async (url: string, { signedIn = true } = {}) => {
  useSession.setState({ session: signedIn ? { expiresAt: '2999-01-01T00:00:00Z' } : null, endReason: null })
  const router = createAppRouter(createMemoryHistory({ initialEntries: [url] }))
  await router.load()
  return router
}

beforeEach(() => useSession.setState({ session: null, endReason: null }))

describe('the route guards', () => {
  it('send a signed-out visitor to sign in, remembering where they were headed', async () => {
    const router = await open('/documents?q=x', { signedIn: false })
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toEqual({ redirect: '/documents?q=x' })
  })

  it('send a signed-in visitor of the sign-in page where they were headed, or home', async () => {
    expect((await open('/login?redirect=%2Fstorage%3Fsort%3Dname')).state.location.pathname).toBe('/storage')
    expect((await open('/register')).state.location.pathname).toBe('/')
    expect((await open('/login?redirect=https%3A%2F%2Fevil.example')).state.location.pathname).toBe('/')
  })

  it('leave the sign-in and sign-up pages open to a signed-out visitor', async () => {
    for (const url of ['/login', '/register', '/forgot-password', '/reset-password']) {
      expect((await open(url, { signedIn: false })).state.location.pathname).toBe(url)
    }
  })

  it('redirects signed-in recovery page visitors home', async () => {
    for (const url of ['/forgot-password', '/reset-password']) {
      expect((await open(url)).state.location.pathname).toBe('/')
    }
  })
})

describe('the redirects', () => {
  it('send the settings page to the account, and the old models page to the models', async () => {
    expect((await open('/settings')).state.location.pathname).toBe('/settings/account')
    expect((await open('/settings/models')).state.location.pathname).toBe('/models')
  })
})

describe('the routes', () => {
  it.each([
    ['/', 'Dashboard'],
    ['/documents', 'Documents'],
    ['/documents/f1', 'DocumentOverview'],
    ['/documents/f1/runs/r1', 'Run'],
    ['/documents/f1/view', 'Workspace'],
    ['/translate', 'Translate'],
    ['/activity', 'Activity'],
    ['/storage', 'Storage'],
    ['/tools', 'Tools'],
    ['/tools/ocr', 'Ocr'],
    ['/tools/ocr/e1', 'Extraction'],
    ['/tools/images-to-pdf', 'ImagesToPdf'],
    ['/tools/pdf', 'PdfTools'],
    ['/models', 'Models'],
    ['/settings/account', 'AccountSettings'],
  ])('has a page at %s', async (url) => {
    const router = await open(url)
    expect(router.state.location.pathname).toBe(url)
    expect(router.state.matches.at(-1)?.status).toBe('success')
    await router.preloadRoute({ to: url })
  })

  it('has the sign-in and sign-up pages for a signed-out visitor', async () => {
    for (const url of ['/login', '/register', '/forgot-password', '/reset-password']) {
      const router = await open(url, { signedIn: false })
      await router.preloadRoute({ to: url })
      expect(router.state.matches.at(-1)?.status).toBe('success')
    }
  })

  it('keeps only valid search values in the address', async () => {
    const router = await open('/documents?status=nope&q=report')
    expect(router.state.matches.at(-1)?.search).toEqual({ q: 'report', status: undefined, folder: undefined })
  })

  it('has only the root, which shows the not-found page, for an address that is nothing', async () => {
    const router = await open('/nothing/here')
    expect(router.state.matches.map((match) => match.routeId)).toEqual(['__root__'])
  })

  it('builds one with the browser’s history when none is given', () => {
    expect(createAppRouter().history).toBeDefined()
  })
})
