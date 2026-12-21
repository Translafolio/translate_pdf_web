import { useId } from 'react'
import { APP_NAME } from '../../constants/app'
import styles from './Logo.module.css'

export type LogoProps = {
  size?: number
  /** Show the product name next to the mark. */
  withName?: boolean
}

/** The product mark; same drawing as public/favicon.svg. */
const Logo = ({ size = 32, withName = false }: LogoProps) => {
  const gradientId = `logo-${useId().replace(/[^\w-]/g, '')}`
  return (
    <span className={styles.logo}>
      <svg
        className={styles.mark}
        width={size}
        height={size}
        viewBox="0 0 32 32"
        role="img"
        aria-label={withName ? undefined : APP_NAME}
        aria-hidden={withName ? true : undefined}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9cb4f6" />
            <stop offset="1" stopColor="#5468d8" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="10" fill={`url(#${gradientId})`} />
        <path d="M11 8.5h7l4.5 4.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 8.5 22V11A2.5 2.5 0 0 1 11 8.5Z" fill="#fff" />
        <path d="M12 15.5h8M12 19h5.5" stroke="#7389ed" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="23.5" cy="8.5" r="3.5" fill="#f0a866" stroke="#fff" strokeWidth="1.5" />
      </svg>
      {withName ? APP_NAME : null}
    </span>
  )
}

export default Logo
