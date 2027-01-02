import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import { RotateCw, X } from 'lucide-react'
import Dropzone from '../../../../shared/components/ui/Dropzone'
import IconButton from '../../../../shared/components/ui/IconButton'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import MoveButtons from '../../components/MoveButtons'
import { TOOL_RUN_COPY } from '../../constants/toolRunCopy'
import { IMAGES_COPY } from '../constants/imagesCopy'
import type { ImageList } from '../hooks/useImageList'
import ImagePreview from './ImagePreview'
import styles from '../ImagesToPdfPage.styles'

const ACCEPT = 'image/png,image/jpeg,image/webp'

/** The image list with thumbnails, reorder, rotate and remove (image 9, left). */
const IMAGE_BATCH = 12

const ImageListPanel = ({ list }: { list: ImageList }) => {
  const [page, setPage] = useState(0)
  const last = Math.max(0, Math.ceil(list.items.length / IMAGE_BATCH) - 1)
  const current = Math.min(page, last)
  const start = current * IMAGE_BATCH
  return (
    <section className={styles.panel} aria-labelledby="images-title">
      <h2 id="images-title" className={styles.panelTitle}>
        {IMAGES_COPY.images}
      </h2>
      <Dropzone
        title={IMAGES_COPY.dropTitle}
        description={IMAGES_COPY.dropText}
        accept={ACCEPT}
        multiple
        onFiles={list.add}
      />
      {list.problem ? <InlineAlert tone="warning" title={list.problem} /> : null}
      {list.items.length === 0 ? <p className={styles.muted}>{IMAGES_COPY.empty}</p> : null}
      <ol className={styles.imageList}>
        {list.items.slice(start, start + IMAGE_BATCH).map((item, localIndex) => (
          <li key={item.id} className={styles.imageRow} data-selected={item.id === list.selected?.id || undefined}>
            <button
              type="button"
              className={styles.imageSelect}
              aria-current={item.id === list.selected?.id || undefined}
              aria-label={IMAGES_COPY.select(item.file.name, start + localIndex + 1)}
              onClick={() => list.select(item.id)}
            >
              <span className={styles.thumb}>
                <ImagePreview item={item} alt="" />
              </span>
              <span className={styles.imageName}>{item.file.name}</span>
            </button>
            <span className={styles.imageActions}>
              <MoveButtons
                name={item.file.name}
                index={start + localIndex}
                count={list.items.length}
                onMove={(step) => list.move(item.id, step)}
              />
              <IconButton
                size="sm"
                variant="ghost"
                label={IMAGES_COPY.rotate(item.file.name)}
                icon={<RotateCw />}
                onClick={() => list.rotate(item.id)}
              />
              <IconButton
                size="sm"
                variant="ghost"
                label={TOOL_RUN_COPY.remove(item.file.name)}
                icon={<X />}
                onClick={() => list.remove(item.id)}
              />
            </span>
          </li>
        ))}
      </ol>
      {list.items.length > IMAGE_BATCH ? (
        <nav aria-label="Image list pages">
          <Button disabled={current === 0} onClick={() => setPage(current - 1)}>
            Previous images
          </Button>
          <span>
            {' '}
            {start + 1}–{Math.min(start + IMAGE_BATCH, list.items.length)} of {list.items.length}{' '}
          </span>
          <Button disabled={current === last} onClick={() => setPage(current + 1)}>
            Next images
          </Button>
        </nav>
      ) : null}
    </section>
  )
}

export default ImageListPanel
