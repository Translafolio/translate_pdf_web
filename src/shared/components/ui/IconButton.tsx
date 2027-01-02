import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.styles'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonClasses'

export type IconButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Accessible name. Required: the button shows only an icon. */
  label: string
  icon: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
}

const IconButton = ({
  label,
  icon,
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    className={buttonClasses({ variant, size, iconOnly: true, className })}
    {...rest}
  >
    <span className={`${styles.icon} ${styles.iconOnlyIcon}`} aria-hidden="true">
      {icon}
    </span>
  </button>
)

export default IconButton
