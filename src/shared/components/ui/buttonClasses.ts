import { cx } from '../../utils/cx'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'ai' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonClassOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  iconOnly?: boolean
  fullWidth?: boolean
  className?: string
}

/** Button styling for other elements too, such as a router link that looks like a button. */
export const buttonClasses = ({
  variant = 'secondary',
  size = 'md',
  iconOnly = false,
  fullWidth = false,
  className,
}: ButtonClassOptions = {}) =>
  cx(
    styles.button,
    iconOnly && styles.iconOnly,
    styles[variant],
    size !== 'md' && styles[size],
    fullWidth && styles.fullWidth,
    className,
  )
