import type { ImageItem } from '../models/imageItem'

export type ImagePreviewProps = {
  item: ImageItem
  /** Empty for a thumbnail next to its file name. */
  alt: string
}

/** One chosen image, turned by its rotation. Its object URL lives as long as the element. */
const ImagePreview = ({ item, alt }: ImagePreviewProps) => {
  const { file } = item
  const showFile = (image: HTMLImageElement | null) => {
    if (!image) return undefined
    const url = URL.createObjectURL(file)
    image.src = url
    return () => URL.revokeObjectURL(url)
  }
  return <img ref={showFile} alt={alt} style={{ rotate: `${item.rotation}deg` }} />
}

export default ImagePreview
