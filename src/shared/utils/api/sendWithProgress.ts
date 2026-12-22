import { API_BASE_URL, authorizationHeader, notifyUnauthorized } from './apiClient'
import { ApiError } from './ApiError'

export type UploadProgress = { loaded: number; total: number }

export type UploadOptions = {
  onProgress?: (progress: UploadProgress) => void
  signal?: AbortSignal
}

type RequestBody = { body: File | FormData; headers?: Record<string, string> }

const canceled = () => new DOMException('Upload canceled', 'AbortError')

/** The headers of the answer that callers read. */
const answerHeaders = (xhr: XMLHttpRequest) => {
  const headers = new Headers()
  for (const name of ['Content-Type', 'Retry-After']) {
    const value = xhr.getResponseHeader(name)
    if (value) headers.set(name, value)
  }
  return headers
}

/**
 * POSTs files with the bearer token and gives the successful answer, or throws
 * ApiError. It uses XHR because fetch can't report upload progress (PLAN.md §7.3).
 */
export const sendWithProgress = (
  path: string,
  { body, headers = {} }: RequestBody,
  { onProgress, signal }: UploadOptions = {},
) =>
  new Promise<Response>((resolve, reject) => {
    if (signal?.aborted) {
      reject(canceled())
      return
    }
    const xhr = new XMLHttpRequest()
    const authorization = authorizationHeader()
    const abort = () => xhr.abort()

    const finish = async () => {
      const response = new Response(xhr.response as Blob | null, { status: xhr.status, headers: answerHeaders(xhr) })
      if (response.ok) return response
      if (xhr.status === 401 && 'Authorization' in authorization) notifyUnauthorized()
      const problem: unknown = await response.json().catch(() => null)
      throw ApiError.fromResponse(response, problem)
    }

    xhr.open('POST', `${API_BASE_URL}${path}`)
    xhr.responseType = 'blob'
    for (const [name, value] of Object.entries({ ...headers, ...authorization })) xhr.setRequestHeader(name, value)
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress?.({ loaded: event.loaded, total: event.total })
    })
    xhr.addEventListener('load', () => finish().then(resolve, reject))
    xhr.addEventListener('error', () => reject(new TypeError('Network error while uploading')))
    xhr.addEventListener('abort', () => reject(canceled()))
    xhr.addEventListener('loadend', () => signal?.removeEventListener('abort', abort))
    signal?.addEventListener('abort', abort)
    xhr.send(body)
  })

export const isAbortError = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'
