import type { PdfFile } from '../../models/api'
import { sendWithProgress, type UploadOptions } from './sendWithProgress'

const CREATED = 201

export type StoredPdf = {
  file: PdfFile
  /** False when the account already had this very PDF. */
  isNew: boolean
}

/**
 * `POST /files` with the PDF as the body. An identical PDF returns the stored
 * file (200) instead of a new one (201).
 */
export const storePdf = async (file: File, options?: UploadOptions): Promise<StoredPdf> => {
  const headers = { 'Content-Type': 'application/pdf', 'X-File-Name': encodeURIComponent(file.name) }
  const response = await sendWithProgress('/files', { body: file, headers }, options)
  return { file: (await response.json()) as PdfFile, isNew: response.status === CREATED }
}

/** Stores a PDF and gives its document, new or not. */
export const uploadPdf = async (file: File, options?: UploadOptions): Promise<PdfFile> =>
  (await storePdf(file, options)).file
