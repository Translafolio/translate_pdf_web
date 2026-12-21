import type { ReactNode } from 'react'
import styles from './Toast.module.css'

export type ProgressRingProps = {
  /** From 0 to 1. */
  value: number
  label: string
  size?: number
  strokeWidth?: number
  /** Shown in the middle, such as "45%". */
  children?: ReactNode
}

const ProgressRing = ({ value, label, size = 36, strokeWidth = 4, children }: ProgressRingProps) => {
  const clamped = Math.min(1, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <span
      className={styles.ring}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
    >
      <svg width={size} height={size} aria-hidden="true">
        <circle className={styles.ringTrack} cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={strokeWidth} />
        <circle
          className={styles.ringValue}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
        />
      </svg>
      {children ? <span className={styles.ringCenter}>{children}</span> : null}
    </span>
  )
}

export default ProgressRing
