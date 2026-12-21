import { Check } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
  description?: string
}

const Checkbox = ({ label, description, id, className, ...inputProps }: CheckboxProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const descriptionId = `${inputId}-description`
  return (
    <div className={cx(styles.checkboxRow, className)}>
      <span className={styles.checkboxBox}>
        <input
          id={inputId}
          type="checkbox"
          className={styles.checkbox}
          aria-describedby={description ? descriptionId : undefined}
          {...inputProps}
        />
        <Check className={styles.checkboxMark} strokeWidth={3} aria-hidden="true" />
      </span>
      <div className={styles.switchText}>
        <label htmlFor={inputId} className={styles.label}>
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

export default Checkbox
