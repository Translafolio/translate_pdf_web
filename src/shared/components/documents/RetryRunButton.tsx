import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { RUN_LABELS } from '../../constants/runLabels'
import { useJobActions } from '../../hooks/useJobActions'
import type { Run } from '../../models/api'
import type { StoredFileRef } from '../../models/jobs'
import Button from '../ui/Button'
import type { ButtonVariant } from '../ui/buttonClasses'

export type RetryRunButtonProps = {
  file: StoredFileRef
  run: Run
  variant?: ButtonVariant
  /** Use the saved models instead of the ones the run had. */
  withSavedModels?: boolean
  /** Called with the new run once it is queued. */
  onStarted?: (run: Run) => void
}

/** Starts a failed or canceled run again with its own options. Shows nothing for other runs. */
const RetryRunButton = ({ file, run, variant = 'ghost', withSavedModels = false, onStarted }: RetryRunButtonProps) => {
  const { rerun } = useJobActions()
  const [starting, setStarting] = useState(false)
  if (run.status !== 'failed' && run.status !== 'canceled') return null

  const retry = async () => {
    setStarting(true)
    const started = await rerun(file, run, withSavedModels)
    setStarting(false)
    if (started) onStarted?.(started)
  }

  return (
    <Button size="sm" variant={variant} leadingIcon={<RotateCcw />} loading={starting} onClick={() => void retry()}>
      {withSavedModels ? RUN_LABELS.retryWithSavedModels : RUN_LABELS.retry}
    </Button>
  )
}

export default RetryRunButton
