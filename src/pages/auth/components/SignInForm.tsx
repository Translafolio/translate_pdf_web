import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Button from '../../../shared/components/ui/Button'
import Checkbox from '../../../shared/components/ui/Checkbox'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../shared/components/ui/PasswordField'
import TextField from '../../../shared/components/ui/TextField'
import { useSession } from '../../../shared/stores/useSession'
import { isApiError } from '../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { problemFieldErrors } from '../../../shared/utils/api/problemFields'
import { useAfterSignIn } from '../hooks/useAfterSignIn'
import { useRetryCountdown } from '../hooks/useRetryCountdown'
import { useSignIn } from '../hooks/useSignIn'
import { SignInFormSchema, type SignInFormValues } from '../models/authForms'
import styles from '../AuthLayout.module.css'

const TITLE = 'Welcome back'
const SUBTITLE = 'Sign in to translate your PDFs.'
const EXPIRED_NOTICE = 'Your session ended. Sign in again to continue.'
const DELETED_NOTICE = 'Your account and everything in it were deleted.'
const USERNAME_LABEL = 'Username'
const PASSWORD_LABEL = 'Password'
const REMEMBER_LABEL = 'Remember me'
const REMEMBER_DESCRIPTION = "Stay signed in for 90 days instead of 7. Skip this on a shared computer."
const SUBMIT_LABEL = 'Sign in'
const FAILED_TITLE = "Couldn't sign you in"
const SIGN_UP_PROMPT = 'New here?'
const SIGN_UP_LINK = 'Create an account'
const FIELDS = ['username', 'password'] as const
const DEFAULT_RETRY_SECONDS = 30
const REMEMBER_UNSUPPORTED = "This server doesn't support “Remember me” yet. Untick it and sign in again."

const retryLabel = (seconds: number) => `Try again in ${seconds}s`

const SignInForm = () => {
  const signIn = useSignIn()
  const afterSignIn = useAfterSignIn()
  const countdown = useRetryCountdown()
  const endReason = useSession((state) => state.endReason)
  const sessionExpired = endReason === 'expired'
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(SignInFormSchema),
    mode: 'onTouched',
    defaultValues: { username: '', password: '', rememberMe: false },
  })

  const handleError = (error: unknown) => {
    if (problemFieldErrors(error, ['remember_me'] as const).length > 0) {
      setFormError(REMEMBER_UNSUPPORTED)
      return
    }
    const fieldErrors = problemFieldErrors(error, FIELDS)
    fieldErrors.forEach(({ field, message }) => setError(field, { message }))
    if (isApiError(error) && error.code === 'too_many_attempts') {
      countdown.start(error.retryAfterSeconds ?? DEFAULT_RETRY_SECONDS)
    }
    if (fieldErrors.length === 0) setFormError(errorMessage(error))
  }

  const onSubmit = (values: SignInFormValues) => {
    setFormError(null)
    signIn.mutate(
      {
        username: values.username,
        password: values.password,
        ...(values.rememberMe ? { remember_me: true } : {}),
      },
      { onSuccess: afterSignIn, onError: handleError },
    )
  }

  const isLockedOut = countdown.secondsLeft > 0

  return (
    <section className={styles.card} aria-labelledby="sign-in-title">
      <header className={styles.heading}>
        <h1 id="sign-in-title" className={styles.title}>
          {TITLE}
        </h1>
        <p className={styles.subtitle}>{SUBTITLE}</p>
      </header>
      {sessionExpired && !formError ? <InlineAlert tone="warning" title={EXPIRED_NOTICE} /> : null}
      {endReason === 'deleted' && !formError ? <InlineAlert tone="success" title={DELETED_NOTICE} /> : null}
      {formError ? <InlineAlert tone="danger" title={FAILED_TITLE}>{formError}</InlineAlert> : null}
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label={USERNAME_LABEL}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.username?.message}
          {...register('username')}
        />
        <PasswordField
          label={PASSWORD_LABEL}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Checkbox label={REMEMBER_LABEL} description={REMEMBER_DESCRIPTION} {...register('rememberMe')} />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          className={styles.submit}
          loading={signIn.isPending}
          disabled={isLockedOut}
        >
          {isLockedOut ? retryLabel(countdown.secondsLeft) : SUBMIT_LABEL}
        </Button>
      </form>
      <p className={styles.footer}>
        {SIGN_UP_PROMPT} <Link to="/register">{SIGN_UP_LINK}</Link>
      </p>
    </section>
  )
}

export default SignInForm
