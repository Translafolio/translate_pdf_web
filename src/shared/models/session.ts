/** A signed-in session as the browser keeps it. `expiresAt` is the server's `expires_at`. */
export interface StoredSession {
  token: string
  expiresAt: string
}
