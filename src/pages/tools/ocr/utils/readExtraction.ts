import type { ExtractedPage, TextExtraction } from '../../../../shared/models/api'
import { apiClient, unwrap } from '../../../../shared/utils/api/apiClient'

/** The API's largest page, so reading everything takes the fewest requests. */
const MAX_PAGE_SIZE = 200

export const readExtraction = (extractionId: string, signal: AbortSignal): Promise<TextExtraction> =>
  unwrap(
    apiClient.GET('/text-extractions/{extraction_id}', { params: { path: { extraction_id: extractionId } }, signal }),
  )

/** The text of the next pages after a page number, in page order. */
export const readPagesAfter = (
  extractionId: string,
  after: number,
  limit: number,
  signal: AbortSignal,
): Promise<ExtractedPage[]> =>
  unwrap(
    apiClient.GET('/text-extractions/{extraction_id}/pages', {
      params: { path: { extraction_id: extractionId }, query: { after, limit } },
      signal,
    }),
  )

/** The text of every page. */
export const readAllPages = async (extractionId: string, signal: AbortSignal): Promise<ExtractedPage[]> => {
  const pages: ExtractedPage[] = []
  let next: ExtractedPage[]
  do {
    next = await readPagesAfter(extractionId, pages.at(-1)?.page ?? 0, MAX_PAGE_SIZE, signal)
    pages.push(...next)
  } while (next.length === MAX_PAGE_SIZE)
  return pages
}
