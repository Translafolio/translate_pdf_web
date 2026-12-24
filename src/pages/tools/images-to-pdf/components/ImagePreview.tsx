import type { ImageItem } from '../models/imageItem'

export type ImagePreviewProps = {
  item: ImageItem
  /** Empty for a thumbnail next to its file name. */
  alt: string
}

/**
 * One chosen image, turned like its page will be. The browser applies the
 * orientation that a camera stored, as the server does. The object URL lives
 * as long as the element.
 */
const ImagePreview = ({ item, alt }: ImagePreviewProps) => {
  const { file, quarterTurns } = item
  // A ref callback with a cleanup is never called with null.
  const showFile = (element: HTMLImageElement | null) => {
    const image = element as HTMLImageElement
    const url = URL.createObjectURL(file)
    image.src = url
    return () => URL.revokeObjectURL(url)
  }
  return (
    <img
      ref={showFile}
      alt={alt}
      data-sideways={quarterTurns % 2 === 1 || undefined}
      style={{ rotate: `${quarterTurns * 90}deg` }}
    />
  )
}

export default ImagePreview
