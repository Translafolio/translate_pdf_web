import { z } from 'zod'
import { DELETE_ACCOUNT_ERRORS } from '../constants/accountCopy'

/** Mirrors the API's `AccountDeletion` rules (openapi.yaml). */
export const DeleteAccountFormSchema = z.object({
  password: z
    .string()
    .min(1, DELETE_ACCOUNT_ERRORS.passwordRequired)
    .max(128, DELETE_ACCOUNT_ERRORS.passwordTooLong),
})

export type DeleteAccountFormValues = z.infer<typeof DeleteAccountFormSchema>
