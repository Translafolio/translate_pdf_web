import * as RadixPopover from '@radix-ui/react-popover'
import { CircleAlert } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import { cx } from '../../utils/cx'
import { matchOptions } from '../../utils/search/matchOptions'
import styles from './Field.module.css'
import overlay from './overlay.module.css'

export type ComboboxSuggestion = {
  value: string
  /** A second line, such as what a model can do. */
  hint?: string
  /** Other words that find it. */
  keywords?: string
}

export type ComboboxProps = {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  suggestions: ComboboxSuggestion[]
  trailing?: ReactNode
  placeholder?: string
  hint?: string
  error?: string
  disabled?: boolean
  name?: string
  /** Most suggestions listed at once; typing narrows them. */
  limit?: number
  /** Show alternatives to the saved value until the user types. */
  browseOnFocus?: boolean
}

const textOf = ({ value, keywords }: ComboboxSuggestion) => (keywords ? `${value} ${keywords}` : value)

const keepInView = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' })

/** A text field that suggests values as you type, and still takes any value. */
const Combobox = ({
  label,
  value,
  onChange,
  onBlur,
  suggestions,
  trailing,
  placeholder,
  hint,
  error,
  disabled,
  name,
  limit = 60,
  browseOnFocus = false,
}: ComboboxProps) => {
  const inputId = useId()
  const listId = `${inputId}-list`
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const [typing, setTyping] = useState(false)
  const filter = browseOnFocus && !typing ? '' : value
  const shown = matchOptions(suggestions, filter, textOf).slice(0, limit)
  const expanded = open && shown.length > 0
  const activeSuggestion = expanded ? shown[active] : undefined

  const choose = (suggestion: ComboboxSuggestion) => {
    setTyping(false)
    onChange(suggestion.value)
    setOpen(false)
    setActive(-1)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (shown.length === 0) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((current) => (current + step + shown.length) % shown.length)
      return
    }
    if (event.key === 'Enter' && activeSuggestion) {
      event.preventDefault()
      choose(activeSuggestion)
      return
    }
    if (event.key === 'Escape' && expanded) {
      // Close the list only, not a dialog around the field.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <RadixPopover.Root open={expanded}>
        <RadixPopover.Anchor asChild>
          <div className={styles.control} data-invalid={Boolean(error)} data-disabled={disabled}>
            <input
              id={inputId}
              name={name}
              className={styles.input}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={expanded}
              aria-controls={listId}
              aria-activedescendant={activeSuggestion ? `${listId}-${active}` : undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              disabled={disabled}
              value={value}
              onChange={(event) => {
                setTyping(true)
                onChange(event.target.value)
                setOpen(true)
                setActive(-1)
              }}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onBlur={() => {
                setOpen(false)
                setTyping(false)
                onBlur?.()
              }}
              onKeyDown={onKeyDown}
            />
            {trailing}
          </div>
        </RadixPopover.Anchor>
        <RadixPopover.Portal>
          <RadixPopover.Content
            align="start"
            sideOffset={6}
            collisionPadding={12}
            className={cx(overlay.content, overlay.searchContent)}
            // Typing continues in the field while the list is open.
            onOpenAutoFocus={(event) => event.preventDefault()}
          >
            <ul id={listId} role="listbox" aria-label={UI_LABELS.suggestions(label)} className={overlay.searchList}>
              {shown.map((suggestion, index) => (
                <li
                  key={suggestion.value}
                  id={`${listId}-${index}`}
                  ref={index === active ? keepInView : undefined}
                  role="option"
                  aria-selected={suggestion.value === value}
                  data-active={index === active || undefined}
                  className={overlay.searchOption}
                  // Keep focus in the field, so the list doesn't close before the click.
                  onPointerDown={(event) => event.preventDefault()}
                  onPointerMove={() => setActive(index)}
                  onClick={() => choose(suggestion)}
                >
                  <span className={overlay.searchOptionText}>
                    {suggestion.value}
                    {suggestion.hint ? <span className={overlay.searchOptionHint}>{suggestion.hint}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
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
          <CircleAlert size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default Combobox
