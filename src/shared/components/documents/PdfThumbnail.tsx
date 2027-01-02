import { FileText } from 'lucide-react'
import { useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { useThumbnail } from '../../hooks/useThumbnail'
import type { PdfFile } from '../../models/api'
import { cx } from '../../utils/cx'
import Skeleton from '../ui/Skeleton'
import styles from './documents.styles'

export type PdfThumbnailProps = {
  file: PdfFile
  className?: string
}

/** The first page, drawn when the card nears the viewport. Decorative: the card names the file. */
const PdfThumbnail = ({ file, className }: PdfThumbnailProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState<string>()
  const inView = useInView(ref)
  const { data: image, isFetching } = useThumbnail(file, inView)

  return (
    <div ref={ref} className={cx(styles.thumbnail, className)} aria-hidden="true">
      {image && image !== failed ? <img src={image} alt="" draggable={false} onError={() => setFailed(image)} /> : <FileText />}
      {isFetching ? <Skeleton className={styles.thumbnailSkeleton} height="100%" radius={0} /> : null}
    </div>
  )
}

export default PdfThumbnail
