import { useState } from 'react'
import { RUN_LABELS } from '../constants/runLabels'
import type { Run } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { errorMessage } from '../utils/api/errorMessage'

/** Cancels a run, and keeps why it couldn't. */
export const useCancelRun = (onCanceled: () => void) => {
  const [error, setError] = useState<string | null>(null)

  const cancel = async (run: Run) => {
    setError(null)
    try {
      await unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: run.id } } }))
      onCanceled()
    } catch (reason) {
      setError(`${RUN_LABELS.cancelFailed} ${errorMessage(reason)}`)
    }
  }

  return { cancel, error }
}
