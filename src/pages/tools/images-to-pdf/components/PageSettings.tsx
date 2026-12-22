import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import Select from '../../../../shared/components/ui/Select'
import StepSlider from '../../../../shared/components/ui/StepSlider'
import TextField from '../../../../shared/components/ui/TextField'
import { IMAGES_COPY, PAGE_SIZES } from '../constants/imagesCopy'
import type { PageMargin, PageOrientation, PageSetup, PageSize } from '../models/imageItem'
import styles from '../ImagesToPdfPage.module.css'

const NAME_MAX_LENGTH = 200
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
  setup: PageSetup
  /** What the PDF is called when no name is typed. */
  defaultName: string
  onChange: (setup: PageSetup) => void
}

/** Page size, orientation, margin and the PDF's name (image 9, right). */
const PageSettings = ({ setup, defaultName, onChange }: PageSettingsProps) => (
  <>
    <Select
      label={IMAGES_COPY.size}
      options={SIZE_OPTIONS}
      value={setup.size}
      onValueChange={(size) => onChange({ ...setup, size: size as PageSize })}
    />
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{IMAGES_COPY.orientation}</span>
      <SegmentedControl
        label={IMAGES_COPY.orientation}
        options={ORIENTATIONS}
        value={setup.orientation}
        onValueChange={(orientation) => onChange({ ...setup, orientation })}
      />
    </div>
    <StepSlider
      label={IMAGES_COPY.margin}
      options={MARGINS}
      value={setup.margin}
      onValueChange={(margin) => onChange({ ...setup, margin })}
    />
    <TextField
      label={IMAGES_COPY.name}
      placeholder={defaultName}
      autoComplete="off"
      maxLength={NAME_MAX_LENGTH}
      value={setup.name}
      onChange={(event) => onChange({ ...setup, name: event.target.value })}
    />
  </>
)

export default PageSettings
