import { useState } from 'react'
import { RUN_LABELS } from '../constants/runLabels'
import type { Run } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { requestDetails, type ErrorDetails } from '../utils/errorDetails'
import { errorMessage } from '../utils/api/errorMessage'

/** Cancels a run, and keeps why it couldn't. */
export const useCancelRun = (onCanceled: () => void) => {
  const [failure, setFailure] = useState<{ message: string; details?: ErrorDetails } | null>(null)

  const cancel = async (run: Run) => {
    setFailure(null)
    try {
      await unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: run.id } } }))
      onCanceled()
    } catch (reason) {
      setFailure({ message: `${RUN_LABELS.cancelFailed} ${errorMessage(reason)}`, details: requestDetails(reason) })
    }
  }

  return { cancel, error: failure?.message ?? null, details: failure?.details }
}
