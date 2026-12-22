import { z } from 'zod'
import { newPasswordSchema, PASSWORDS_DIFFER } from '../../../../shared/models/passwordRules'
import { PASSWORD_ERRORS } from '../constants/accountCopy'

/** Mirrors the API's `PasswordChange` rules (openapi.yaml), with the new password typed twice. */
export const ChangePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, PASSWORD_ERRORS.passwordRequired).max(128, PASSWORD_ERRORS.passwordTooLong),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: PASSWORDS_DIFFER,
    path: ['confirmPassword'],
  })

export type ChangePasswordFormValues = z.infer<typeof ChangePasswordFormSchema>
