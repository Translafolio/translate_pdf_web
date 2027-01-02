import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { cx } from '../../utils/cx'
import styles from './Field.styles'
import overlay from './overlay.styles'
import SearchSelect from './SearchSelect'

export type SelectOption = {
  value: string
  label: string
  /** A line under the label in the list, such as what the option is good for. */
  description?: string
  disabled?: boolean
}

/** Longer lists open with a search field. */
const SEARCH_THRESHOLD = 8

export type SelectProps = {
  label: string
  hideLabel?: boolean
  options: SelectOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
  /** Always open with a search field, however short the list. */
  searchable?: boolean
  /** A selected option retained while a server search replaces the visible options. */
  selectedOption?: SelectOption
  /** Server-side search and cursor pagination; supplied options are already filtered. */
  remote?: {
    query: string
    onQueryChange: (query: string) => void
    loading: boolean
    hasMore: boolean
    onLoadMore: () => void
    error?: string
    onRetry: () => void
  }
}

const Select = ({ searchable = false, ...props }: SelectProps) =>
  searchable || props.remote || props.options.length > SEARCH_THRESHOLD ? (
    <SearchSelect {...props} />
  ) : (
    <ListSelect {...props} />
  )

/** A short list, picked from directly. */
const ListSelect = ({
  label,
  hideLabel = false,
  options,
  value,
  onValueChange,
  placeholder,
  hint,
  error,
  disabled,
  className,
}: SelectProps) => {
  const triggerId = useId()
  const hintId = `${triggerId}-hint`
  const errorId = `${triggerId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={triggerId} className={cx(styles.label, hideLabel && 'visually-hidden')}>
        {label}
      </label>
      <RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
        <RadixSelect.Trigger
          id={triggerId}
          className={cx(styles.control, styles.selectTrigger)}
          data-invalid={Boolean(error)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        >
          <span className={styles.selectValue}>
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          <RadixSelect.Icon className={styles.adornment}>
            <ChevronDown />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content position="popper" sideOffset={6} className={cx(overlay.content, overlay.selectContent)}>
            <RadixSelect.Viewport className={overlay.selectViewport}>
              {options.map((option) => (
                <RadixSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={overlay.item}
                >
                  <span className={overlay.itemBody}>
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    {option.description ? <span className={overlay.itemDescription}>{option.description}</span> : null}
                  </span>
                  <RadixSelect.ItemIndicator className={overlay.itemIndicator}>
                    <Check />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default Select
