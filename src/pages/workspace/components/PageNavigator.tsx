import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import IconButton from '../../../shared/components/ui/IconButton'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

export type PageNavigatorProps = {
  page: number
  pageCount: number
  onGoTo: (page: number) => void
  /** Goes to the page shown before or after; null when there is none. */
  onPrevious: (() => void) | null
  onNext: (() => void) | null
}

/** `‹ [ 1 ] of 40 ›`. Typing a number and pressing Enter jumps there. */
const PageNavigator = ({ page, pageCount, onGoTo, onPrevious, onNext }: PageNavigatorProps) => {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = (event?: FormEvent) => {
    event?.preventDefault()
    const typed = Number(draft)
    setDraft(null)
    if (Number.isInteger(typed) && typed >= 1 && typed <= pageCount) onGoTo(typed)
  }

  return (
    <form className={styles.toolGroup} onSubmit={commit}>
      <IconButton
        size="sm"
        variant="ghost"
        label={WORKSPACE_COPY.previousPage}
        icon={<ChevronLeft />}
        disabled={onPrevious === null}
        onClick={() => onPrevious?.()}
      />
      <input
        className={styles.pageInput}
        inputMode="numeric"
        aria-label={WORKSPACE_COPY.pageInput}
        value={draft ?? String(page)}
        onChange={(event) => setDraft(event.target.value.replaceAll(/\D/g, '').slice(0, 5))}
        onFocus={(event) => event.target.select()}
        onBlur={() => commit()}
      />
      <span className={styles.pageCount}>{WORKSPACE_COPY.pageOf(pageCount)}</span>
      <IconButton
        size="sm"
        variant="ghost"
        label={WORKSPACE_COPY.nextPage}
        icon={<ChevronRight />}
        disabled={onNext === null}
        onClick={() => onNext?.()}
      />
    </form>
  )
}

export default PageNavigator
