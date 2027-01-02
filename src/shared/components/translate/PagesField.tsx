import type { UseFormRegisterReturn } from 'react-hook-form'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { resolvePages, type PageSelection } from '../../utils/pageRange'
import TextField from '../ui/TextField'
import styles from './translate.styles'

type PageInput = 'pageList' | 'skipPages'
export type PagesFieldProps = PageSelection & {
  inputs: Record<PageInput, UseFormRegisterReturn>
  errors: Partial<Record<PageInput, { message?: string }>>
}

const PagesField = ({ inputs, errors, ...selection }: PagesFieldProps) => {
  const result = resolvePages(selection)
  const count = 'pages' in result ? result.pages?.length : undefined
  return (
    <fieldset className={styles.group}>
      <legend className={styles.groupLabel}>{TRANSLATE_LABELS.pages}</legend>
      <div className={styles.pageRange}>
        <TextField
          label="Pages to include"
          placeholder="All pages"
          autoComplete="off"
          error={errors.pageList?.message}
          {...inputs.pageList}
        />
        <TextField
          label="Pages to skip"
          placeholder="None"
          autoComplete="off"
          error={errors.skipPages?.message}
          {...inputs.skipPages}
        />
        <p className={styles.pageRangeHint}>
          Combine ranges and single pages in either field, such as 1-100, 110, 120. Skipped pages take priority.
        </p>
        <div className={styles.pageRangeHint} aria-live="polite">
          {selection.pageCount !== null && <span>{TRANSLATE_LABELS.pageCountHint(selection.pageCount)}</span>}
          {count !== undefined && (
            <span>
              {' '}
              {count} {count === 1 ? 'page' : 'pages'} selected.
            </span>
          )}
        </div>
      </div>
    </fieldset>
  )
}
export default PagesField
