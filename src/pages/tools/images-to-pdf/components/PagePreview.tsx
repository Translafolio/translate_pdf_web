import { ImageIcon, RotateCw } from 'lucide-react'
import type { CSSProperties } from 'react'
import Button from '../../../../shared/components/ui/Button'
import { IMAGES_COPY, PAGE_SIZES } from '../constants/imagesCopy'
import type { ImageList } from '../hooks/useImageList'
import type { PageMargin, PageSetup } from '../models/imageItem'
import styles from '../ImagesToPdfPage.module.css'
import ImagePreview from './ImagePreview'

/** Of the page's width, on every side, as the server lays pages out. */
const MARGIN_PERCENT: Record<PageMargin, number> = { none: 0, small: 5, large: 10 }

/** The selected image on its page, as it would be laid out (image 9, center). */
const PagePreview = ({ list, setup }: { list: ImageList; setup: PageSetup }) => {
  const sheet = PAGE_SIZES.find((candidate) => candidate.value === setup.size) as (typeof PAGE_SIZES)[number]
  const aspect = setup.orientation === 'portrait' ? sheet.aspect : 1 / sheet.aspect
  const selected = list.selected
  const index = selected ? list.items.indexOf(selected) + 1 : 0
  const sheetStyle = { '--sheet-aspect': aspect, '--sheet-margin': `${MARGIN_PERCENT[setup.margin]}cqw` } as CSSProperties

  return (
    <section className={styles.canvas} aria-labelledby="page-preview-title">
      <h2 id="page-preview-title" className="visually-hidden">
        {IMAGES_COPY.page}
      </h2>
      <div className={styles.sheet} style={sheetStyle}>
        {selected ? (
          <div className={styles.sheetArea}>
            <ImagePreview key={selected.id} item={selected} alt={selected.file.name} />
          </div>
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
