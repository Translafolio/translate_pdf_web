/** Any origin works here: a target that leaves it isn't a path on this site. */
const BASE_ORIGIN = 'http://localhost'

/**
 * Accepts only a path on this site ("/documents?q=x"), so a crafted
 * ?redirect= can't send someone to another origin after they sign in.
 *
 * The URL parser decides, as in the browser: it drops tabs and line breaks and
 * reads "\" as "/", so "/<tab>/evil.example" is another site, not a path.
 */
export const safeRedirect = (target: unknown): string | null => {
  if (typeof target !== 'string' || !target.startsWith('/')) return null
  if (!URL.canParse(target, BASE_ORIGIN)) return null

  const { origin, pathname, search, hash } = new URL(target, BASE_ORIGIN)
  if (origin !== BASE_ORIGIN || pathname.startsWith('//')) return null
  return `${pathname}${search}${hash}`
}
