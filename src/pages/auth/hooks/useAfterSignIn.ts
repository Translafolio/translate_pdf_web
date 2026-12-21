import { useNavigate, useSearch } from '@tanstack/react-router'
import { safeRedirect } from '../../../shared/utils/safeRedirect'

/** Where to go once signed in: back to the page that asked, or home. */
export const useAfterSignIn = () => {
  const navigate = useNavigate()
  const { redirect } = useSearch({ strict: false })
  return () => navigate({ href: safeRedirect(redirect) ?? '/', replace: true })
}
