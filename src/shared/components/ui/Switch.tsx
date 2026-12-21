import * as RadixSwitch from '@radix-ui/react-switch'
import { useId } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type SwitchProps = {
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

const Switch = ({ label, description, checked, onCheckedChange, disabled, className }: SwitchProps) => {
  const id = useId()
  const descriptionId = `${id}-description`
  return (
    <div className={cx(styles.switchRow, className)}>
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        className={styles.switch}
      >
        <RadixSwitch.Thumb className={styles.switchThumb} />
      </RadixSwitch.Root>
      <div className={styles.switchText}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {description ? (
          <p id={descriptionId} className={styles.hint}>
            {description}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default Switch
