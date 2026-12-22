import type { WorkspaceView } from '../../../app/searchParams'
import { useImageAspect } from '../../../shared/hooks/useImageAspect'
import { usePdfAspect } from '../../../shared/hooks/usePdfAspect'
import { usePdfDocument } from '../../../shared/hooks/usePdfDocument'
import { useThumbnail } from '../../../shared/hooks/useThumbnail'
import type { PdfFile, Run } from '../../../shared/models/api'
import { originalPdfPath, resultPages } from '../../../shared/utils/runs/resultPages'
import { totalDownload } from '../utils/totalDownload'
import { useTranslatedPdf } from './useTranslatedPdf'

/**
 * The original PDF (always open, for the thumbnails) and, outside the
 * original view, the shown run's translated PDF. `attempt` reopens both.
 */
export const useWorkspaceDocuments = (file: PdfFile, run: Run | null, view: WorkspaceView, attempt: number) => {
  const original = usePdfDocument(originalPdfPath(file.id), String(attempt))
  const translated = useTranslatedPdf(run, view !== 'original', attempt)
  // The server's picture of page 1 arrives long before a large scan does.
  const preview = useThumbnail(file, original.isLoading).data ?? null
  const previewAspect = useImageAspect(preview)
  const aspect = usePdfAspect(original.document) ?? previewAspect
  const pages = run ? resultPages(run, file.page_count) : []
  return {
    original: original.document,
    translated: translated.document,
    /** Original page number → page number in the translated PDF. */
    translatedPage: new Map(pages.map((page, index) => [page, index + 1])),
    /** The first page's height ÷ width, for sheets not drawn yet. */
    aspect,
    /** Page 1 of the original as a picture, to show until the PDF is there. */
    preview,
    /** What is still to arrive of the PDFs in view, or null when they are open. */
    download: totalDownload([view === 'translated' ? null : original.download, translated.download]),
    openError: original.error ?? translated.error,
  }
}
