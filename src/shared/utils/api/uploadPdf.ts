import type { PdfFile } from '../../models/api'
import { API_BASE_URL, authorizationHeader, notifyUnauthorized } from './apiClient'
import { ApiError } from './ApiError'

export type UploadProgress = { loaded: number; total: number }

export type UploadPdfOptions = {
  onProgress?: (progress: UploadProgress) => void
  signal?: AbortSignal
}

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const retryAfterHeaders = (xhr: XMLHttpRequest) => {
  const retryAfter = xhr.getResponseHeader('Retry-After')
  return new Headers(retryAfter ? { 'Retry-After': retryAfter } : {})
}

/**
 * `POST /files` with the PDF as the body. It uses XHR because fetch can't
 * report upload progress (PLAN.md §7.3). An identical PDF returns the stored
 * file (200) instead of a new one (201).
 */
export const uploadPdf = (file: File, { onProgress, signal }: UploadPdfOptions = {}) =>
  new Promise<PdfFile>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/files`)
    const headers = authorizationHeader()
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value)
    xhr.setRequestHeader('Content-Type', 'application/pdf')
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name))

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress?.({ loaded: event.loaded, total: event.total })
    })
    xhr.addEventListener('load', () => {
      const body = parseJson(xhr.responseText)
      if (xhr.status === 200 || xhr.status === 201) {
        resolve(body as PdfFile)
        return
      }
      if (xhr.status === 401 && 'Authorization' in headers) notifyUnauthorized()
      reject(ApiError.fromResponse(new Response(null, { status: xhr.status, headers: retryAfterHeaders(xhr) }), body))
    })
    xhr.addEventListener('error', () => reject(new TypeError('Network error while uploading')))
    xhr.addEventListener('abort', () => reject(new DOMException('Upload canceled', 'AbortError')))

    if (signal?.aborted) {
      reject(new DOMException('Upload canceled', 'AbortError'))
      return
    }
    signal?.addEventListener('abort', () => xhr.abort())
    xhr.send(file)
  })

export const isAbortError = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'
