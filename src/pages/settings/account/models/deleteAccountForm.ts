import { z } from 'zod'
import { PASSWORD_ERRORS } from '../constants/accountCopy'

/** Mirrors the API's `AccountDeletion` rules (openapi.yaml). */
export const DeleteAccountFormSchema = z.object({
  password: z
    .string()
    .min(1, PASSWORD_ERRORS.passwordRequired)
    .max(128, PASSWORD_ERRORS.passwordTooLong),
})

export type DeleteAccountFormValues = z.infer<typeof DeleteAccountFormSchema>
