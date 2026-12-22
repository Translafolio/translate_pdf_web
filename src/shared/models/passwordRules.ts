import { z } from 'zod'

const NOT_ONLY_SPACES = /\S/

/** Mirrors what the API accepts as a new password (openapi.yaml). */
export const newPasswordSchema = z
  .string()
  .min(12, 'Use at least 12 characters.')
  .max(128, 'Use at most 128 characters.')
  .regex(NOT_ONLY_SPACES, "A password can't be only spaces.")

export const PASSWORDS_DIFFER = "The passwords don't match."
