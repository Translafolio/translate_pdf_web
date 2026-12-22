import { useState } from 'react'
import PageHeader from '../../../shared/components/layout/PageHeader'
import Button from '../../../shared/components/ui/Button'
import { useTranslatePdf } from '../../../shared/hooks/useTranslatePdf'
import { createPdfFromImages } from '../../../shared/utils/tools/createPdfFromImages'
import DiscardDialog from '../components/DiscardDialog'
import ToolResult from '../components/ToolResult'
import { useDiscardGuard } from '../hooks/useDiscardGuard'
import { useToolRun } from '../hooks/useToolRun'
import { resultFileName } from '../utils/resultFileName'
import CreateActions from './components/CreateActions'
import ImageListPanel from './components/ImageListPanel'
import PagePreview from './components/PagePreview'
import PageSettings from './components/PageSettings'
import { IMAGES_COPY } from './constants/imagesCopy'
import { useImageList } from './hooks/useImageList'
import type { PageSetup } from './models/imageItem'
import styles from './ImagesToPdfPage.module.css'

const INITIAL_SETUP: PageSetup = { size: 'a4', orientation: 'portrait', margin: 'small', name: '' }

/** Images in, arranged on pages, out as one PDF (image 9; PLAN.md §5.7). */
const ImagesToPdfPage = () => {
  const list = useImageList()
  const [setup, setSetup] = useState(INITIAL_SETUP)
  const { state, run, reset } = useToolRun()
  const translate = useTranslatePdf()
  const guard = useDiscardGuard()

  const isRunning = state.status === 'running'
  const defaultName = resultFileName(list.items[0]?.file.name ?? IMAGES_COPY.defaultName, '.pdf')

  const create = async (thenTranslate: boolean) => {
    const images = list.items.map(({ file, quarterTurns }) => ({ file, quarterTurns: quarterTurns % 4 }))
    const options = { page_size: setup.size, orientation: setup.orientation, margin: setup.margin }
    const name = setup.name.trim() === '' ? defaultName : resultFileName(setup.name, '.pdf')
    const pdf = await run(async ({ signal, onProgress }) => {
      const blob = await createPdfFromImages(images, options, signal, onProgress)
      return new File([blob], name, { type: blob.type })
    })
    if (!pdf) return
    if (thenTranslate) translate(pdf)
    else guard.markUnused()
  }

  return (
    <div className={styles.page}>
      <PageHeader title={IMAGES_COPY.title} description={IMAGES_COPY.description} />
      {state.status === 'done' ? (
        <div className={styles.result}>
          <ToolResult file={state.file} onUsed={guard.markUsed}>
            <Button onClick={() => guard.leave(reset)}>{IMAGES_COPY.back}</Button>
          </ToolResult>
        </div>
      ) : (
        <div className={styles.layout}>
          <div className={styles.imagesArea} inert={isRunning}>
            <ImageListPanel list={list} />
          </div>
          <div className={styles.canvasArea} inert={isRunning}>
            <PagePreview list={list} setup={setup} />
          </div>
          <section className={styles.panel} aria-labelledby="page-settings-title">
            <h2 id="page-settings-title" className={styles.panelTitle}>
              {IMAGES_COPY.settings}
            </h2>
            <div className={styles.settings} inert={isRunning}>
              <PageSettings setup={setup} defaultName={defaultName} onChange={setSetup} />
            </div>
            <CreateActions
              state={state}
              imageCount={list.items.length}
              onCreate={(thenTranslate) => void create(thenTranslate)}
              onCancel={reset}
            />
          </section>
        </div>
      )}
      <DiscardDialog guard={guard} />
    </div>
  )
}

export default ImagesToPdfPage
