/**
 * Accepts only a path on this site ("/documents?q=x"), so a crafted
 * ?redirect= can't send someone to another origin after they sign in.
 */
export const safeRedirect = (target: unknown): string | null => {
  if (typeof target !== 'string') return null
  if (!target.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) return null
  return target
}
