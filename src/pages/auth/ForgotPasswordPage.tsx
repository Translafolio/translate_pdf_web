import { Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import Button from '../../shared/components/ui/Button'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import TextField from '../../shared/components/ui/TextField'
import { errorMessage } from '../../shared/utils/api/errorMessage'
import { apiClient, unwrap } from '../../shared/utils/api/apiClient'
import styles from './AuthLayout.styles'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const address = email.trim()
    if (address.length < 5 || address.length > 254 || !EMAIL_PATTERN.test(address)) {
      setFieldError('Enter a valid email address.')
      return
    }
    setFieldError('')
    setRequestError('')
    setPending(true)
    void unwrap(apiClient.POST('/password-resets', { body: { email: address } }))
      .then(() => setSubmitted(true))
      .catch((error: unknown) => setRequestError(errorMessage(error)))
      .finally(() => setPending(false))
  }

  return (
    <section className={styles.card} aria-labelledby="forgot-password-title">
      <header className={styles.heading}>
        <h1 id="forgot-password-title" className={styles.title}>
          Reset your password
        </h1>
        <p className={styles.subtitle}>Enter your account email and we’ll send a reset link.</p>
      </header>
      {submitted ? (
        <InlineAlert tone="success" title="Check your email">
          If that address has an account, we’ll send a reset link. It can take a few minutes.
        </InlineAlert>
      ) : (
        <>
          {requestError ? (
            <InlineAlert tone="danger" title="Couldn’t send the request">
              {requestError}
            </InlineAlert>
          ) : null}
          <form className={styles.form} onSubmit={submit} noValidate>
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldError}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth className={styles.submit} loading={pending}>
              Send reset link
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

export default ForgotPasswordPage
