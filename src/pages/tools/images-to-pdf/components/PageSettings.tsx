import { FileDown, Sparkles } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import Select from '../../../../shared/components/ui/Select'
import StepSlider from '../../../../shared/components/ui/StepSlider'
import { IMAGES_COPY, PAGE_SIZES } from '../constants/imagesCopy'
import type { PageMargin, PageOrientation, PageSize } from '../models/imageItem'
import styles from '../ImagesToPdfPage.module.css'

const ORIENTATIONS: { value: PageOrientation; label: string }[] = [
  { value: 'portrait', label: IMAGES_COPY.portrait },
  { value: 'landscape', label: IMAGES_COPY.landscape },
]
const MARGINS: { value: PageMargin; label: string }[] = [
  { value: 'none', label: IMAGES_COPY.margins.none },
  { value: 'small', label: IMAGES_COPY.margins.small },
  { value: 'large', label: IMAGES_COPY.margins.large },
]
const SIZE_OPTIONS = PAGE_SIZES.map(({ value, label }) => ({ value, label }))

export type PageSettingsProps = {
  size: PageSize
  orientation: PageOrientation
  margin: PageMargin
  onSize: (size: PageSize) => void
  onOrientation: (orientation: PageOrientation) => void
  onMargin: (margin: PageMargin) => void
  canCreate: boolean
  busy: boolean
  onCreate: (translate: boolean) => void
}

/** Page size, orientation and margin, then the two stacked actions (image 9, right). */
const PageSettings = ({
  size,
  orientation,
  margin,
  onSize,
  onOrientation,
  onMargin,
  canCreate,
  busy,
  onCreate,
}: PageSettingsProps) => (
  <section className={styles.panel} aria-labelledby="page-settings-title">
    <h2 id="page-settings-title" className={styles.panelTitle}>
      {IMAGES_COPY.settings}
    </h2>
    <Select label={IMAGES_COPY.size} options={SIZE_OPTIONS} value={size} onValueChange={(value) => onSize(value as PageSize)} />
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{IMAGES_COPY.orientation}</span>
      <SegmentedControl label={IMAGES_COPY.orientation} options={ORIENTATIONS} value={orientation} onValueChange={onOrientation} />
    </div>
    <StepSlider label={IMAGES_COPY.margin} options={MARGINS} value={margin} onValueChange={onMargin} />
    <div className={styles.ctas}>
      <Button variant="primary" fullWidth leadingIcon={<FileDown />} disabled={!canCreate} loading={busy} onClick={() => onCreate(false)}>
        {IMAGES_COPY.create}
      </Button>
      <Button variant="ai" fullWidth leadingIcon={<Sparkles />} disabled={!canCreate || busy} onClick={() => onCreate(true)}>
        {IMAGES_COPY.createTranslate}
      </Button>
    </div>
  </section>
)

export default PageSettings
