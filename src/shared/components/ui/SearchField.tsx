import { Search } from 'lucide-react'
import { useId, type InputHTMLAttributes } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.module.css'
import Kbd from './Kbd'

export type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  label: string
  /** Visible keyboard hint, such as "⌘K". The shortcut itself is bound by the caller. */
  shortcut?: string
}

const SearchField = ({ label, shortcut, className, id, ...inputProps }: SearchFieldProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <div className={cx(styles.control, styles.search, className)}>
      <label htmlFor={inputId} className="visually-hidden">
        {label}
      </label>
      <span className={styles.adornment} aria-hidden="true">
        <Search />
      </span>
      <input
        id={inputId}
        type="search"
        className={styles.input}
        aria-keyshortcuts={shortcut ? 'Control+K Meta+K' : undefined}
        {...inputProps}
      />
      {shortcut ? <Kbd>{shortcut}</Kbd> : null}
    </div>
  )
}

export default SearchField
