import { ImageIcon, RotateCw } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import { IMAGES_COPY, PAGE_SIZES } from '../constants/imagesCopy'
import type { ImageList } from '../hooks/useImageList'
import type { PageMargin, PageOrientation, PageSize } from '../models/imageItem'
import styles from '../ImagesToPdfPage.module.css'
import ImagePreview from './ImagePreview'

const MARGIN_PERCENT: Record<PageMargin, number> = { none: 0, small: 5, large: 10 }

export type PagePreviewProps = {
  list: ImageList
  size: PageSize
  orientation: PageOrientation
  margin: PageMargin
}

/** The selected image on its page, as it would be laid out (image 9, center). */
const PagePreview = ({ list, size, orientation, margin }: PagePreviewProps) => {
  const sheet = PAGE_SIZES.find((candidate) => candidate.value === size) ?? PAGE_SIZES[0]
  const aspect = orientation === 'portrait' ? sheet.aspect : 1 / sheet.aspect
  const selected = list.selected
  const index = selected ? list.items.indexOf(selected) + 1 : 0

  return (
    <section className={styles.canvas} aria-labelledby="page-preview-title">
      <h2 id="page-preview-title" className="visually-hidden">
        {IMAGES_COPY.page}
      </h2>
      <div className={styles.sheet} style={{ aspectRatio: `1 / ${aspect}`, padding: `${MARGIN_PERCENT[margin]}%` }}>
        {selected ? (
          <ImagePreview key={selected.id} item={selected} alt={selected.file.name} />
        ) : (
          <ImageIcon aria-hidden="true" className={styles.sheetEmpty} />
        )}
      </div>
      {selected ? (
        <div className={styles.canvasBar}>
          <span className={styles.muted}>{IMAGES_COPY.pageOf(index, list.items.length)}</span>
          <Button size="sm" leadingIcon={<RotateCw />} onClick={() => list.rotate(selected.id)}>
            {IMAGES_COPY.rotateSelected}
          </Button>
        </div>
      ) : null}
    </section>
  )
}

export default PagePreview
