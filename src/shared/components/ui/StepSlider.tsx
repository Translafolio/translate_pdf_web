import * as RadixSlider from '@radix-ui/react-slider'
import { useId } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'

export type StepSliderOption<T extends string> = {
  value: T
  label: string
}

export type StepSliderProps<T extends string> = {
  label: string
  /** Ordered from lowest to highest. */
  options: StepSliderOption<T>[]
  value: T
  onValueChange: (value: T) => void
  hint?: string
  disabled?: boolean
  className?: string
}

/** A slider over named steps, such as OCR quality from Low to High. */
const StepSlider = <T extends string>({
  label,
  options,
  value,
  onValueChange,
  hint,
  disabled,
  className,
}: StepSliderProps<T>) => {
  const labelId = useId()
  const hintId = `${labelId}-hint`
  const index = Math.max(0, options.findIndex((option) => option.value === value))
  const current = options[index]

  return (
    <div className={cx(styles.field, className)}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <RadixSlider.Root
        className={styles.slider}
        min={0}
        max={options.length - 1}
        step={1}
        value={[index]}
        disabled={disabled}
        onValueChange={([next]) => {
          const option = options[next]
          if (option) onValueChange(option.value)
        }}
      >
        <RadixSlider.Track className={styles.sliderTrack}>
          <RadixSlider.Range className={styles.sliderRange} />
        </RadixSlider.Track>
        <RadixSlider.Thumb
          className={styles.sliderThumb}
          aria-labelledby={labelId}
          aria-valuetext={current?.label}
          aria-describedby={hint ? hintId : undefined}
        />
      </RadixSlider.Root>
      <div className={styles.sliderTicks} aria-hidden="true">
        {options.map((option) => (
          <span key={option.value} className={styles.sliderTick} data-active={option.value === value}>
            {option.label}
          </span>
        ))}
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export default StepSlider
