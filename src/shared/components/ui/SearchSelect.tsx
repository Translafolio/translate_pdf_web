import * as RadixPopover from '@radix-ui/react-popover'
import { Check, ChevronDown, Search } from 'lucide-react'
import { useId, useState, type Dispatch, type KeyboardEvent, type SetStateAction } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import { cx } from '../../utils/cx'
import { matchOptions } from '../../utils/search/matchOptions'
import styles from './Field.styles'
import overlay from './overlay.styles'
import Button from './Button'
import type { SelectOption, SelectProps } from './Select'

const PAGE_STEP = 8

const keepInView = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'nearest' })

const chooseOption = (
  options: SelectOption[],
  index: number,
  onValueChange: (value: string) => void,
  close: () => void,
) => {
  const option = options[index]
  if (!option || option.disabled) return
  onValueChange(option.value)
  close()
}

const moveActive = (length: number, step: number, setActive: Dispatch<SetStateAction<number>>) => {
  if (length === 0) return
  setActive((current) => (current + step + length) % length)
}

const handleSearchKey = (
  event: KeyboardEvent<HTMLInputElement>,
  active: number,
  length: number,
  choose: () => void,
  move: (step: number) => void,
  setActive: Dispatch<SetStateAction<number>>,
) => {
  const actions: Record<string, () => void> = {
    ArrowDown: () => move(1),
    ArrowUp: () => move(-1),
    PageDown: () => setActive(Math.min(active + PAGE_STEP, Math.max(0, length - 1))),
    PageUp: () => setActive(Math.max(active - PAGE_STEP, 0)),
    Enter: choose,
  }
  const action = actions[event.key]
  if (!action) return
  event.preventDefault()
  action()
}

type SearchResultsProps = {
  options: SelectOption[]
  active: number
  listId: string
  label: string
  value?: string
  loading: boolean
  hasMore: boolean
  error?: string
  onChoose: (index: number) => void
  onActiveChange: (index: number) => void
  onLoadMore?: () => void
  onRetry?: () => void
}

const SearchResults = ({
  options,
  active,
  listId,
  label,
  value,
  loading,
  hasMore,
  error,
  onChoose,
  onActiveChange,
  onLoadMore,
  onRetry,
}: SearchResultsProps) => (
  <>
    <ul id={listId} role="listbox" aria-label={label} className={overlay.searchList}>
      {options.map((option, index) => (
        <li
          key={option.value}
          id={`${listId}-${option.value}`}
          ref={index === active ? keepInView : undefined}
          role="option"
          aria-selected={option.value === value}
          aria-disabled={option.disabled || undefined}
          data-active={index === active || undefined}
          className={overlay.searchOption}
          onPointerMove={() => onActiveChange(index)}
          onClick={() => onChoose(index)}
        >
          <span className={overlay.itemBody}>
            <span className={overlay.searchOptionText}>{option.label}</span>
            {option.description ? <span className={overlay.itemDescription}>{option.description}</span> : null}
          </span>
          {option.value === value ? <Check aria-hidden="true" className={overlay.searchCheck} /> : null}
        </li>
      ))}
    </ul>
    {loading ? (
      <p role="status" className={overlay.searchEmpty}>
        {UI_LABELS.loading}
      </p>
    ) : null}
    {error ? (
      <div role="alert">
        <p>{error}</p>
        <Button size="sm" onClick={() => onRetry?.()}>
          {UI_LABELS.retry}
        </Button>
      </div>
    ) : null}
    {options.length === 0 && !loading && !error ? <p className={overlay.searchEmpty}>{UI_LABELS.noMatches}</p> : null}
    {hasMore ? (
      <Button size="sm" fullWidth disabled={loading} onClick={() => onLoadMore?.()}>
        {UI_LABELS.loadMore}
      </Button>
    ) : null}
  </>
)

type SearchSelectFieldProps = {
  label: string
  hideLabel: boolean
  className?: string
  hint?: string
  error?: string
  disabled?: boolean
  triggerId: string
  listId: string
  hintId: string
  errorId: string
  describedBy?: string
  open: boolean
  changeOpen: (next: boolean) => void
  selected?: SelectOption
  placeholder?: string
  activeOption?: SelectOption
  query: string
  remote?: SelectProps['remote']
  setQuery: (query: string) => void
  setActive: Dispatch<SetStateAction<number>>
  onSearchKey: (event: KeyboardEvent<HTMLInputElement>) => void
  shown: SelectOption[]
  active: number
  value?: string
  choose: (index: number) => void
}

const SearchSelectField = ({
  label,
  hideLabel,
  className,
  hint,
  error,
  disabled,
  triggerId,
  listId,
  hintId,
  errorId,
  describedBy,
  open,
  changeOpen,
  selected,
  placeholder,
  activeOption,
  query,
  remote,
  setQuery,
  setActive,
  onSearchKey,
  shown,
  active,
  value,
  choose,
}: SearchSelectFieldProps) => (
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
              value={remote?.query ?? query}
              onChange={(event) => {
                setQuery(event.target.value)
                remote?.onQueryChange(event.target.value)
                setActive(0)
              }}
              onKeyDown={onSearchKey}
            />
          </div>
          <SearchResults
            options={shown}
            active={active}
            listId={listId}
            label={label}
            value={value}
            loading={remote?.loading ?? false}
            hasMore={remote?.hasMore ?? false}
            error={remote?.error}
            onChoose={choose}
            onActiveChange={setActive}
            onLoadMore={remote?.onLoadMore}
            onRetry={remote?.onRetry}
          />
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
  selectedOption,
  remote,
}: SelectProps) => {
  const triggerId = useId()
  const listId = `${triggerId}-list`
  const hintId = `${triggerId}-hint`
  const errorId = `${triggerId}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const selected = options.find((option) => option.value === value) ?? selectedOption
  const shown = remote ? options : matchOptions(options, query, (option) => option.label)
  const activeOption = shown[active]

  const close = () => setOpen(false)
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (next) {
      setQuery('')
      remote?.onQueryChange('')
      setActive(
        Math.max(
          0,
          options.findIndex((option) => option.value === value),
        ),
      )
    }
  }
  const choose = (index: number) => chooseOption(shown, index, onValueChange, close)
  const move = (step: number) => moveActive(shown.length, step, setActive)
  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) =>
    handleSearchKey(event, active, shown.length, () => choose(active), move, setActive)

  return (
    <SearchSelectField
      label={label}
      hideLabel={hideLabel}
      className={className}
      hint={hint}
      error={error}
      disabled={disabled}
      triggerId={triggerId}
      listId={listId}
      hintId={hintId}
      errorId={errorId}
      describedBy={describedBy}
      open={open}
      changeOpen={changeOpen}
      selected={selected}
      placeholder={placeholder}
      activeOption={activeOption}
      query={query}
      remote={remote}
      setQuery={setQuery}
      setActive={setActive}
      onSearchKey={onSearchKey}
      shown={shown}
      active={active}
      value={value}
      choose={choose}
    />
  )
}

export default SearchSelect
