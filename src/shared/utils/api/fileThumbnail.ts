import { fetchFile } from './downloadPdf'

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => resolve(String(reader.result)))
    reader.addEventListener('error', () => reject(reader.error ?? new Error("Couldn't read the thumbnail")))
    reader.readAsDataURL(blob)
  })

/**
 * The first page of a file as an image data URL, drawn by the API
 * (`GET /files/{file_id}/thumbnail`), so lists never open whole PDFs.
 */
export const loadThumbnail = async (fileId: string, signal: AbortSignal): Promise<string> =>
  readAsDataUrl(await fetchFile(`/files/${encodeURIComponent(fileId)}/thumbnail`, signal))
