/**
 * What the page knows of a signed-in session. Its token is in an HttpOnly
 * cookie that no script can read. `expiresAt` is the server's `expires_at`.
 */
export interface StoredSession {
  expiresAt: string
}
