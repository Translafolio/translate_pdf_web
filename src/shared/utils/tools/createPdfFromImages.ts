import type { ImagesToPdfOptions } from '../../models/api'
import type { UploadOptions } from '../api/sendWithProgress'
import { sendToolRequest } from './sendToolRequest'

export type PageImage = {
  file: File
  /** Clockwise, from 0 to 3. */
  quarterTurns: number
}

/** Makes a PDF with one page per picture (PNG, JPEG or WebP), in this order. */
export const createPdfFromImages = (
  images: PageImage[],
  options: Omit<ImagesToPdfOptions, 'images'>,
  signal?: AbortSignal,
  onProgress?: UploadOptions['onProgress'],
): Promise<Blob> =>
  sendToolRequest(
    '/tools/images-to-pdf',
    { ...options, images: images.map(({ quarterTurns }) => ({ quarter_turns: quarterTurns })) },
    images.map(({ file }) => file),
    { signal, onProgress },
  )
