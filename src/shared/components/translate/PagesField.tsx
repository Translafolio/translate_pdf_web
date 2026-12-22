import type { UseFormRegisterReturn } from 'react-hook-form'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import SegmentedControl from '../ui/SegmentedControl'
import TextField from '../ui/TextField'
import styles from './translate.module.css'

type PageInput = 'pageFrom' | 'pageTo' | 'pageList'
type PagesMode = (typeof PAGE_MODE_OPTIONS)[number]['value']

export type PagesFieldProps = {
  mode: PagesMode
  onModeChange: (mode: PagesMode) => void
  /** Pages of the chosen document, when known. */
  pageCount: number | null
  /** The registered text fields of the form. */
  inputs: Record<PageInput, UseFormRegisterReturn>
  errors: Partial<Record<PageInput, { message?: string }>>
}

const PAGE_MODE_OPTIONS = [
  { value: 'all' as const, label: TRANSLATE_LABELS.allPages },
  { value: 'range' as const, label: TRANSLATE_LABELS.rangePages },
  { value: 'list' as const, label: TRANSLATE_LABELS.listPages },
]

/** All pages, a range such as 5 to 8, or specific pages such as 1, 4, 9. */
const PagesField = ({ mode, onModeChange, pageCount, inputs, errors }: PagesFieldProps) => {
  const countHint = pageCount === null ? undefined : TRANSLATE_LABELS.pageCountHint(pageCount)

  return (
    <div className={styles.group}>
      <span className={styles.groupLabel}>{TRANSLATE_LABELS.pages}</span>
      <SegmentedControl
        label={TRANSLATE_LABELS.pages}
        options={PAGE_MODE_OPTIONS}
        value={mode}
        onValueChange={onModeChange}
      />
      {mode === 'range' ? (
        <div className={styles.pageRange}>
          <TextField
            label={TRANSLATE_LABELS.pageFrom}
            inputMode="numeric"
            autoComplete="off"
            placeholder="1"
            error={errors.pageFrom?.message}
            {...inputs.pageFrom}
          />
          <TextField
            label={TRANSLATE_LABELS.pageTo}
            inputMode="numeric"
            autoComplete="off"
            placeholder={pageCount === null ? undefined : String(pageCount)}
            error={errors.pageTo?.message}
            {...inputs.pageTo}
          />
          {countHint ? <p className={styles.pageRangeHint}>{countHint}</p> : null}
        </div>
      ) : null}
      {mode === 'list' ? (
        <TextField
          label={TRANSLATE_LABELS.pageList}
          hint={countHint ? `${TRANSLATE_LABELS.pageListHint} ${countHint}` : TRANSLATE_LABELS.pageListHint}
          inputMode="numeric"
          autoComplete="off"
          error={errors.pageList?.message}
          {...inputs.pageList}
        />
      ) : null}
    </div>
  )
}

export default PagesField
