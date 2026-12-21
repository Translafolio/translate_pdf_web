import * as RadixPopover from '@radix-ui/react-popover'
import { Check, ChevronDown, Search } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import { cx } from '../../utils/cx'
import { matchOptions } from '../../utils/search/matchOptions'
import styles from './Field.module.css'
import overlay from './overlay.module.css'
import type { SelectProps } from './Select'

const PAGE_STEP = 8

const keepInView = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' })

/** A select whose list starts with a search field, for long lists such as languages. */
const SearchSelect = ({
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
  const listId = `${triggerId}-list`
  const hintId = `${triggerId}-hint`
  const errorId = `${triggerId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const selected = options.find((option) => option.value === value)
  const shown = matchOptions(options, query, (option) => option.label)
  const activeOption = shown[active]

  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (!next) return
    setQuery('')
    setActive(Math.max(0, options.findIndex((option) => option.value === value)))
  }

  const choose = (index: number) => {
    const option = shown[index]
    if (!option || option.disabled) return
    onValueChange(option.value)
    setOpen(false)
  }

  const move = (step: number) => {
    if (shown.length === 0) return
    setActive((current) => (current + step + shown.length) % shown.length)
  }

  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      PageDown: () => setActive(Math.min(active + PAGE_STEP, Math.max(0, shown.length - 1))),
      PageUp: () => setActive(Math.max(active - PAGE_STEP, 0)),
      Enter: () => choose(active),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={triggerId} className={cx(styles.label, hideLabel && 'visually-hidden')}>
        {label}
      </label>
      <RadixPopover.Root open={open} onOpenChange={changeOpen}>
        <RadixPopover.Trigger asChild>
          <button
            type="button"
            id={triggerId}
            className={cx(styles.control, styles.selectTrigger)}
            data-invalid={Boolean(error)}
            data-placeholder={selected ? undefined : ''}
            aria-haspopup="listbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            disabled={disabled}
          >
            <span className={styles.selectValue}>{selected?.label ?? placeholder}</span>
            <span className={styles.adornment} aria-hidden="true">
              <ChevronDown />
            </span>
          </button>
        </RadixPopover.Trigger>
        <RadixPopover.Portal>
          <RadixPopover.Content
            align="start"
            sideOffset={6}
            collisionPadding={12}
            className={cx(overlay.content, overlay.searchContent)}
          >
            <div className={overlay.searchBox}>
              <Search aria-hidden="true" size={16} />
              <input
                className={overlay.searchInput}
                role="combobox"
                aria-label={UI_LABELS.searchIn(label)}
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeOption ? `${listId}-${activeOption.value}` : undefined}
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                onKeyDown={onSearchKey}
              />
            </div>
            <ul id={listId} role="listbox" aria-label={label} className={overlay.searchList}>
              {shown.map((option, index) => (
                <li
                  key={option.value}
                  id={`${listId}-${option.value}`}
                  ref={index === active ? keepInView : undefined}
                  role="option"
                  aria-selected={option.value === value}
                  aria-disabled={option.disabled || undefined}
                  data-active={index === active || undefined}
                  className={overlay.searchOption}
                  onPointerMove={() => setActive(index)}
                  onClick={() => choose(index)}
                >
                  <span className={overlay.itemBody}>
                    <span className={overlay.searchOptionText}>{option.label}</span>
                    {option.description ? (
                      <span className={overlay.itemDescription}>{option.description}</span>
                    ) : null}
                  </span>
                  {option.value === value ? <Check aria-hidden="true" className={overlay.searchCheck} /> : null}
                </li>
              ))}
            </ul>
            {shown.length === 0 ? <p className={overlay.searchEmpty}>{UI_LABELS.noMatches}</p> : null}
          </RadixPopover.Content>
        </RadixPopover.Portal>
      </RadixPopover.Root>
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

export default SearchSelect
