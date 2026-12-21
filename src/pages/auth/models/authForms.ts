import { z } from 'zod'

/** Mirrors the API's `Login` and `SignUp` rules (openapi.yaml), with readable messages. */

export const SignInFormSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.').max(64, 'Use at most 64 characters.'),
  password: z.string().min(1, 'Enter your password.').max(128, 'Use at most 128 characters.'),
  rememberMe: z.boolean(),
})

export type SignInFormValues = z.infer<typeof SignInFormSchema>

const USERNAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NOT_ONLY_SPACES = /\S/

export const SignUpFormSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Use at least 3 characters.')
      .max(64, 'Use at most 64 characters.')
      .regex(USERNAME_PATTERN, 'Start with a letter or number; then use letters, numbers, dots, dashes or underscores.'),
    email: z
      .string()
      .trim()
      .min(5, 'Enter your email.')
      .max(254, 'Use at most 254 characters.')
      .regex(EMAIL_PATTERN, 'Enter an email like name@example.com.'),
    password: z
      .string()
      .min(12, 'Use at least 12 characters.')
      .max(128, 'Use at most 128 characters.')
      .regex(NOT_ONLY_SPACES, "A password can't be only spaces."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "The passwords don't match.",
    path: ['confirmPassword'],
  })

export type SignUpFormValues = z.infer<typeof SignUpFormSchema>
