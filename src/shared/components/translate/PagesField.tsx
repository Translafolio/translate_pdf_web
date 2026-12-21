import { Controller, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { TranslateFormValues } from '../../models/translateForm'
import SegmentedControl from '../ui/SegmentedControl'
import TextField from '../ui/TextField'
import styles from './translate.module.css'

export type PagesFieldProps = {
  control: Control<TranslateFormValues>
  register: UseFormRegister<TranslateFormValues>
  errors: FieldErrors<TranslateFormValues>
}

const PAGE_MODE_OPTIONS = [
  { value: 'all' as const, label: TRANSLATE_LABELS.allPages },
  { value: 'range' as const, label: TRANSLATE_LABELS.rangePages },
  { value: 'list' as const, label: TRANSLATE_LABELS.listPages },
]

/** All pages, a range such as 5 to 8, or specific pages such as 1, 4, 9. */
const PagesField = ({ control, register, errors }: PagesFieldProps) => {
  const [pagesMode, pageCount] = useWatch({ control, name: ['pagesMode', 'pageCount'] })
  const countHint = pageCount === null ? undefined : TRANSLATE_LABELS.pageCountHint(pageCount)

  return (
    <div className={styles.group}>
      <span className={styles.groupLabel}>{TRANSLATE_LABELS.pages}</span>
      <Controller
        control={control}
        name="pagesMode"
        render={({ field }) => (
          <SegmentedControl
            label={TRANSLATE_LABELS.pages}
            options={PAGE_MODE_OPTIONS}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />
      {pagesMode === 'range' ? (
        <div className={styles.pageRange}>
          <TextField
            label={TRANSLATE_LABELS.pageFrom}
            inputMode="numeric"
            autoComplete="off"
            placeholder="1"
            error={errors.pageFrom?.message}
            {...register('pageFrom')}
          />
          <TextField
            label={TRANSLATE_LABELS.pageTo}
            inputMode="numeric"
            autoComplete="off"
            placeholder={pageCount === null ? undefined : String(pageCount)}
            error={errors.pageTo?.message}
            {...register('pageTo')}
          />
          {countHint ? <p className={styles.pageRangeHint}>{countHint}</p> : null}
        </div>
      ) : null}
      {pagesMode === 'list' ? (
        <TextField
          label={TRANSLATE_LABELS.pageList}
          hint={countHint ? `${TRANSLATE_LABELS.pageListHint} ${countHint}` : TRANSLATE_LABELS.pageListHint}
          inputMode="numeric"
          autoComplete="off"
          error={errors.pageList?.message}
          {...register('pageList')}
        />
      ) : null}
    </div>
  )
}

export default PagesField
