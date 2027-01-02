import { useState } from 'react'
import { usePdfDocument } from '../../../shared/hooks/usePdfDocument'
import type { Run } from '../../../shared/models/api'
import { translatedPdfPath } from '../../../shared/utils/runs/resultPages'

/**
 * Opens a run's translated PDF, and opens it again once a re-render finishes.
 * While pages render again the API serves the previous result, so the open
 * document stays until the new one is ready.
 */
export const useTranslatedPdf = (run: Run | null, enabled: boolean, attempt: number) => {
  const runId = run?.id ?? null
  const finished = run?.finished_at ?? null
  const [known, setKnown] = useState({ runId, finished })
  const version = finished ?? (known.runId === runId ? known.finished : null)
  if (runId !== known.runId || version !== known.finished) setKnown({ runId, finished: version })
  return usePdfDocument(runId && enabled ? translatedPdfPath(runId) : null, `${version ?? ''}:${attempt}`)
}
