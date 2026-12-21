import { CircleAlert } from 'lucide-react'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label: string
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean
  hint?: string
  error?: string
  leadingIcon?: ReactNode
  /** Content at the end of the control, such as a toggle button. */
  trailing?: ReactNode
}

const TextField = ({
  label,
  hideLabel = false,
  hint,
  error,
  leadingIcon,
  trailing,
  id,
  className,
  disabled,
  ...inputProps
}: TextFieldProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={inputId} className={cx(styles.label, hideLabel && 'visually-hidden')}>
        {label}
      </label>
      <div className={styles.control} data-invalid={Boolean(error)} data-disabled={disabled}>
        {leadingIcon ? (
          <span className={styles.adornment} aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          {...inputProps}
        />
        {trailing}
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error}>
          <CircleAlert size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default TextField
