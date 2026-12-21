import type { WorkspaceView } from '../../../app/searchParams'
import { usePdfAspect } from '../../../shared/hooks/usePdfAspect'
import { usePdfDocument } from '../../../shared/hooks/usePdfDocument'
import type { PdfFile, Run } from '../../../shared/models/api'
import { originalPdfPath, resultPages } from '../../../shared/utils/runs/resultPages'
import { useTranslatedPdf } from './useTranslatedPdf'

/**
 * The original PDF (always open, for the thumbnails) and, outside the
 * original view, the shown run's translated PDF. `attempt` reopens both.
 */
export const useWorkspaceDocuments = (file: PdfFile, run: Run | null, view: WorkspaceView, attempt: number) => {
  const original = usePdfDocument(originalPdfPath(file.id), String(attempt))
  const translated = useTranslatedPdf(run, view !== 'original', attempt)
  const aspect = usePdfAspect(original.document)
  const pages = run ? resultPages(run, file.page_count) : []
  return {
    original: original.document,
    translated: translated.document,
    /** Original page number → page number in the translated PDF. */
    translatedPage: new Map(pages.map((page, index) => [page, index + 1])),
    /** The first page's height ÷ width, for sheets not drawn yet. */
    aspect,
    openError: original.error ?? translated.error,
  }
}
