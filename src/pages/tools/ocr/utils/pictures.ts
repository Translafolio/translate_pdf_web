import { createPdfFromImages } from '../../../../shared/utils/tools/createPdfFromImages'

const PICTURE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const PICTURE_EXTENSION = /\.(png|jpe?g|webp)$/i
const EXTENSION = /\.[^.]+$/

/** What the file picker offers: PDFs and the pictures the API can turn into one. */
export const READABLE_FILES = 'application/pdf,.pdf,image/png,image/jpeg,image/webp'

export const isPicture = (file: File) =>
  PICTURE_TYPES.has(file.type) || (file.type === '' && PICTURE_EXTENSION.test(file.name))

const pictureSize = async (picture: File) => {
  const bitmap = await createImageBitmap(picture)
  const size = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return size
}

/** The page a picture fills best. One the browser can't open is left to the API to refuse. */
const orientationOf = async (picture: File) => {
  try {
    // The orientation a camera stored is applied, as the API does.
    const { width, height } = await pictureSize(picture)
    return width > height ? 'landscape' : 'portrait'
  } catch {
    return 'portrait'
  }
}

/** Makes a PDF of one page from a picture, under the picture's name. */
export const pictureToPdf = async (picture: File, signal: AbortSignal): Promise<File> => {
  const orientation = await orientationOf(picture)
  const pdf = await createPdfFromImages(
    [{ file: picture, quarterTurns: 0 }],
    { page_size: 'a4', orientation, margin: 'none' },
    signal,
  )
  return new File([pdf], `${picture.name.replace(EXTENSION, '')}.pdf`, { type: 'application/pdf' })
}
