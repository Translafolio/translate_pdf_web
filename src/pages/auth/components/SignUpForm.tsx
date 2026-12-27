import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../shared/components/ui/PasswordField'
import TextField from '../../../shared/components/ui/TextField'
import { isApiError } from '../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { problemFieldErrors } from '../../../shared/utils/api/problemFields'
import { PROBLEM_MESSAGES } from '../../../shared/constants/problemMessages'
import { useAfterSignIn } from '../hooks/useAfterSignIn'
import { useSignUp } from '../hooks/useSignUp'
import { SignUpFormSchema, type SignUpFormValues } from '../models/authForms'
import styles from '../AuthLayout.module.css'

const TITLE = 'Create your account'
const SUBTITLE = 'Translate PDFs while keeping their layout.'
const USERNAME_LABEL = 'Username'
const USERNAME_HINT = '3 to 64 letters, numbers, dots, dashes or underscores.'
const EMAIL_LABEL = 'Email'
const EMAIL_HINT = 'Only stored for now: no email is sent.'
const PASSWORD_LABEL = 'Password'
const PASSWORD_HINT = 'At least 12 characters.'
const CONFIRM_LABEL = 'Confirm password'
const SUBMIT_LABEL = 'Create account'
const FAILED_TITLE = "Couldn't create your account"
const CREATED_TITLE = 'Your account is ready'
const CREATED_SIGN_IN_FAILED = "But we couldn't sign you in:"
const SIGN_IN_PROMPT = 'Already have an account?'
const SIGN_IN_LINK = 'Sign in'
const FIELDS = ['username', 'email', 'password'] as const

type FormNotice = { tone: 'danger' | 'success'; title: string; text: string; error: unknown }

const SignUpForm = () => {
  const signUp = useSignUp()
  const afterSignIn = useAfterSignIn()
  const [notice, setNotice] = useState<FormNotice | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(SignUpFormSchema),
    mode: 'onTouched',
    defaultValues: { username: '', email: '', password: '', confirmPassword: '' },
  })

  const handleSignUpError = (error: unknown) => {
    const fieldErrors = problemFieldErrors(error, FIELDS)
    fieldErrors.forEach(({ field, message }) => setError(field, { message }))
    if (isApiError(error) && error.code === 'username_taken') {
      setError('username', { message: PROBLEM_MESSAGES.username_taken })
      return
    }
    if (isApiError(error) && error.code === 'email_taken') {
      setError('email', { message: PROBLEM_MESSAGES.email_taken })
      return
    }
    if (fieldErrors.length === 0) setNotice({ tone: 'danger', title: FAILED_TITLE, text: errorMessage(error), error })
  }

  const onSubmit = ({ username, email, password }: SignUpFormValues) => {
    setNotice(null)
    signUp.mutate(
      { username, email, password },
      {
        onError: handleSignUpError,
        onSuccess: (result) => {
          if (result.session) {
            afterSignIn()
            return
          }
          setNotice({
            tone: 'success',
            title: CREATED_TITLE,
            error: result.signInError,
            text: `${CREATED_SIGN_IN_FAILED} ${errorMessage(result.signInError)}`,
          })
        },
      },
    )
  }

  return (
    <section className={styles.card} aria-labelledby="sign-up-title">
      <header className={styles.heading}>
        <h1 id="sign-up-title" className={styles.title}>
          {TITLE}
        </h1>
        <p className={styles.subtitle}>{SUBTITLE}</p>
      </header>
      {notice ? (
        <InlineAlert
          error={notice.error}
          failedAction={notice.tone === 'success' ? SIGN_IN_LINK : SUBMIT_LABEL}
          tone={notice.tone}
          title={notice.title}
          action={notice.tone === 'success' ? <Link to="/login">{SIGN_IN_LINK}</Link> : undefined}
        >
          {notice.text}
        </InlineAlert>
      ) : null}
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label={USERNAME_LABEL}
          hint={USERNAME_HINT}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.username?.message}
          {...register('username')}
        />
        <TextField
          label={EMAIL_LABEL}
          hint={EMAIL_HINT}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label={PASSWORD_LABEL}
          hint={PASSWORD_HINT}
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label={CONFIRM_LABEL}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          className={styles.submit}
          loading={signUp.isPending}
        >
          {SUBMIT_LABEL}
        </Button>
      </form>
      <p className={styles.footer}>
        {SIGN_IN_PROMPT} <Link to="/login">{SIGN_IN_LINK}</Link>
      </p>
    </section>
  )
}

export default SignUpForm
