import { useState } from 'react'
import { createPdfFromImagesMock } from '../../../mocks/toolsMock'
import PageHeader from '../../../shared/components/layout/PageHeader'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import ImageListPanel from './components/ImageListPanel'
import PagePreview from './components/PagePreview'
import PageSettings from './components/PageSettings'
import { IMAGES_COPY } from './constants/imagesCopy'
import { useImageList } from './hooks/useImageList'
import type { PageMargin, PageOrientation, PageSize } from './models/imageItem'
import styles from './ImagesToPdfPage.module.css'

/** Images in, arranged on pages, out as one PDF (image 9; PLAN.md §5.7, mock). */
const ImagesToPdfPage = () => {
  const list = useImageList()
  const [size, setSize] = useState<PageSize>('a4')
  const [orientation, setOrientation] = useState<PageOrientation>('portrait')
  const [margin, setMargin] = useState<PageMargin>('small')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<number | null>(null)

  const create = () => {
    setBusy(true)
    setDone(null)
    createPdfFromImagesMock()
      .then(() => setDone(list.items.length))
      .finally(() => setBusy(false))
  }

  return (
    <div className={styles.page}>
      <PageHeader title={IMAGES_COPY.title} description={IMAGES_COPY.description} />
      <InlineAlert tone="info" title={IMAGES_COPY.previewNote} />
      {done === null ? null : <InlineAlert tone="success" title={IMAGES_COPY.created(done)} />}
      <div className={styles.layout}>
        <ImageListPanel list={list} />
        <PagePreview list={list} size={size} orientation={orientation} margin={margin} />
        <PageSettings
          size={size}
          orientation={orientation}
          margin={margin}
          onSize={setSize}
          onOrientation={setOrientation}
          onMargin={setMargin}
          canCreate={list.items.length > 0}
          busy={busy}
          onCreate={create}
        />
      </div>
    </div>
  )
}

export default ImagesToPdfPage
