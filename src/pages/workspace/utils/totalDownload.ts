import type { PdfDownload } from '../../../shared/hooks/usePdfDocument'

/** Several downloads as one, or null when none is running. The total is known once each one is. */
export const totalDownload = (downloads: (PdfDownload | null)[]): PdfDownload | null => {
  const running = downloads.filter((download) => download !== null)
  if (running.length === 0) return null
  return running.reduce((sum, { loaded, total }) => ({
    loaded: sum.loaded + loaded,
    total: sum.total === null || total === null ? null : sum.total + total,
  }))
}
