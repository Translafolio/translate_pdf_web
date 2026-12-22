import { API_BASE_URL, SESSION_HEADERS, notifyUnauthorized } from './apiClient'
import { ApiError } from './ApiError'

/** Long enough for the browser to start the download before the URL is revoked. */
const REVOKE_DELAY_MS = 30_000

/** Fetches a file of the signed-in user, such as a PDF. Throws ApiError on failure. */
export const fetchFile = async (path: string, signal?: AbortSignal): Promise<Blob> => {
  const response = await fetch(`${API_BASE_URL}${path}`, { headers: SESSION_HEADERS, signal })
  if (!response.ok) {
    if (response.status === 401) notifyUnauthorized()
    const body: unknown = await response.json().catch(() => null)
    throw ApiError.fromResponse(response, body)
  }
  return response.blob()
}

/** Saves a file through a temporary object URL, revoked once the download has started (PLAN.md §7.3). */
export const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}

/** Downloads a PDF of the signed-in user. */
export const downloadPdf = async (path: string, fileName: string) => saveBlob(await fetchFile(path), fileName)

const PDF_EXTENSION = /\.pdf$/i

/** "report.pdf" + "ES" → "report (ES).pdf". */
export const translatedFileName = (name: string, languageTag: string) =>
  `${name.replace(PDF_EXTENSION, '')} (${languageTag}).pdf`
