import type { Run } from '../../models/api'
import { hasResult } from './documentStatus'

/**
 * The original page numbers that a run's translated PDF holds, in its page
 * order. A run of chosen pages produces a PDF of only those pages.
 */
export const resultPages = (run: Run, pageCount: number): number[] => {
  const chosen = run.options.pages
  if (chosen?.length) return chosen.toSorted((a, b) => a - b)
  return Array.from({ length: pageCount }, (_, index) => index + 1)
}

/** The newest run that has a translated PDF to show or edit. */
export const latestTranslatedRun = (runs: Run[] | undefined): Run | null =>
  runs?.find((run) => hasResult(run)) ?? null

/** Paths of a file's original PDF and of a run's translated PDF. */
export const originalPdfPath = (fileId: string) => `/files/${encodeURIComponent(fileId)}/content`
export const translatedPdfPath = (runId: string) => `/runs/${encodeURIComponent(runId)}/result`
