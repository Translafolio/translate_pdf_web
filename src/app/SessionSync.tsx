import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useJobs } from '../shared/stores/useJobs'
import { useSession } from '../shared/stores/useSession'
import { onUnauthorized } from '../shared/utils/api/apiClient'
import { storedSession } from '../shared/utils/storage/storedSession'

/** setTimeout overflows past ~24.8 days; a 90-day session re-arms in steps. */
const MAX_TIMER_MS = 2 ** 31 - 1
const AUTH_PATHS = new Set(['/login', '/register'])

/**
 * Keeps the session in step with the outside world (PLAN.md §5.8):
 * other tabs, the expiry time, and 401 answers. Renders nothing.
 */
const SessionSync = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const expiresAt = useSession((state) => state.session?.expiresAt ?? null)

  // Another tab signed in or out.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storedSession.key && event.key !== null) return
      useSession.getState().syncFromStorage()
      const signedIn = useSession.getState().session !== null
      if (signedIn && AUTH_PATHS.has(router.state.location.pathname)) router.navigate({ to: '/' })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [router])

  // The server rejected our token.
  useEffect(() => onUnauthorized(() => useSession.getState().end('expired')), [])

  // The session reaches its expiry while the app is open.
  useEffect(() => {
    if (expiresAt === null) return
    let timer = 0
    const arm = () => {
      const remaining = Date.parse(expiresAt) - Date.now()
      if (remaining <= 0) {
        useSession.getState().end('expired')
        return
      }
      timer = window.setTimeout(arm, Math.min(remaining, MAX_TIMER_MS))
    }
    arm()
    return () => window.clearTimeout(timer)
  }, [expiresAt])

  // However it ended: drop the account's cached data and go to sign-in.
  useEffect(
    () =>
      useSession.subscribe((state, previous) => {
        if (!previous.session || state.session) return
        queryClient.clear()
        useJobs.getState().reset()
        const { pathname, href } = router.state.location
        if (AUTH_PATHS.has(pathname)) return
        const redirect = state.endReason === 'expired' ? href : undefined
        router.navigate({ to: '/login', search: { redirect } })
      }),
    [queryClient, router],
  )

  return null
}

export default SessionSync
