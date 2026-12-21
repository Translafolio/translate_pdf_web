import type { CSSProperties } from 'react'
import { cx } from '../../utils/cx'
import styles from './Toast.module.css'

export type ProgressStep = {
  id: string
  label: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'stopped'
  /** Includes cached units. */
  completed: number
  cached: number
  /** Null until the step knows its size. */
  total: number | null
}

export type StepProgressProps = {
  steps: ProgressStep[]
  className?: string
}

const percent = (value: number, total: number | null) =>
  total ? `${Math.min(100, (value / total) * 100)}%` : '0%'

const stepCount = (step: ProgressStep) =>
  step.total === null ? '' : `${step.completed}/${step.total}`

/** Consecutive steps with their own bars. Cached work shows in a lighter shade. */
const StepProgress = ({ steps, className }: StepProgressProps) => (
  <ol className={cx(styles.steps, className)} style={{ '--step-count': steps.length } as CSSProperties}>
    {steps.map((step) => (
      <li key={step.id} className={styles.step} data-status={step.status}>
        <span className={styles.stepLabel} aria-hidden="true">
          <span className={styles.stepName}>{step.label}</span>
          <span className={styles.stepCount}>{stepCount(step)}</span>
        </span>
        <div
          className={styles.track}
          role="progressbar"
          aria-label={step.label}
          aria-valuemin={0}
          aria-valuemax={step.total ?? undefined}
          aria-valuenow={step.total === null ? undefined : step.completed}
          aria-valuetext={step.total === null ? step.status : `${step.completed} of ${step.total}`}
        >
          <span className={styles.cached} style={{ width: percent(step.cached, step.total) }} />
          <span className={styles.done} style={{ width: percent(step.completed, step.total) }} />
        </div>
      </li>
    ))}
  </ol>
)

export default StepProgress
