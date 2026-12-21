import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Button.module.css'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonClasses'

export type { ButtonSize, ButtonVariant }

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  /** Shows a spinner and blocks clicks while async work runs. */
  loading?: boolean
  fullWidth?: boolean
}

const Button = ({
  variant = 'secondary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={buttonClasses({ variant, size, fullWidth, className })}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...rest}
  >
    {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
    {!loading && leadingIcon ? (
      <span className={styles.icon} aria-hidden="true">
        {leadingIcon}
      </span>
    ) : null}
    {children}
    {trailingIcon ? (
      <span className={styles.icon} aria-hidden="true">
        {trailingIcon}
      </span>
    ) : null}
  </button>
)

export default Button
