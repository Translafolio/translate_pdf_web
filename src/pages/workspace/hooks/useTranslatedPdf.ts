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
  const finished = run?.finished_at ?? null
  const [version, setVersion] = useState(finished)
  if (finished && finished !== version) setVersion(finished)
  return usePdfDocument(run && enabled ? translatedPdfPath(run.id) : null, `${version ?? ''}:${attempt}`)
}
