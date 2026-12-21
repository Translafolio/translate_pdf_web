import * as ToggleGroup from '@radix-ui/react-toggle-group'
import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type SegmentOption<T extends string> = {
  value: T
  label: string
  icon?: ReactNode
  disabled?: boolean
}

export type SegmentedControlProps<T extends string> = {
  /** Accessible name of the group. */
  label: string
  options: SegmentOption<T>[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}

/** One choice out of a few. Clicking the active segment keeps it selected. */
const SegmentedControl = <T extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: SegmentedControlProps<T>) => (
  <ToggleGroup.Root
    type="single"
    aria-label={label}
    value={value}
    onValueChange={(next) => {
      if (next) onValueChange(next as T)
    }}
    className={cx(styles.segmented, className)}
  >
    {options.map((option) => (
      <ToggleGroup.Item
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        className={styles.segment}
      >
        {option.icon ? <span aria-hidden="true">{option.icon}</span> : null}
        {option.label}
      </ToggleGroup.Item>
    ))}
  </ToggleGroup.Root>
)

export default SegmentedControl
