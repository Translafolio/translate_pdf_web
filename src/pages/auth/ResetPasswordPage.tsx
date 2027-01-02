import { Link } from '@tanstack/react-router'
import { useEffect, useState, type FormEvent } from 'react'
import Button from '../../shared/components/ui/Button'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import PasswordField from '../../shared/components/ui/PasswordField'
import { newPasswordSchema, PASSWORDS_DIFFER } from '../../shared/models/passwordRules'
import { apiClient, unwrap } from '../../shared/utils/api/apiClient'
import { errorMessage } from '../../shared/utils/api/errorMessage'
import styles from './AuthLayout.styles'

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

const ResetPasswordPage = () => {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [done, setDone] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (window.location.hash)
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }, [])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = newPasswordSchema.safeParse(password)
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0].message)
      return
    }
    if (password !== confirmation) {
      setFieldError(PASSWORDS_DIFFER)
      return
    }
    setFieldError('')
    setRequestError('')
    setPending(true)
    void unwrap(apiClient.POST('/password-resets/confirm', { body: { token, new_password: password } }))
      .then(() => setDone(true))
      .catch((error: unknown) => setRequestError(errorMessage(error)))
      .finally(() => setPending(false))
  }

  return (
    <section className={styles.card} aria-labelledby="reset-password-title">
      <header className={styles.heading}>
        <h1 id="reset-password-title" className={styles.title}>
          Choose a new password
        </h1>
        <p className={styles.subtitle}>Your reset link works once and expires after one hour.</p>
      </header>
      {!TOKEN_PATTERN.test(token) ? (
        <InlineAlert tone="warning" title="Reset link missing">
          Request a new link to reset your password.
        </InlineAlert>
      ) : done ? (
        <InlineAlert tone="success" title="Password changed">
          Sign in with your new password.
        </InlineAlert>
      ) : (
        <>
          {requestError ? (
            <InlineAlert tone="danger" title="Couldn’t reset password">
              {requestError}
            </InlineAlert>
          ) : null}
          <form className={styles.form} onSubmit={submit} noValidate>
            <PasswordField
              label="New password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldError}
            />
            <PasswordField
              label="Confirm new password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth className={styles.submit} loading={pending}>
              Reset password
            </Button>
          </form>
        </>
      )}
      <p className={styles.footer}>
        <Link to="/login">Back to sign in</Link>
      </p>
    </section>
  )
}

export default ResetPasswordPage
