import { useRef, useState } from 'react'

/** Asks before a result that nobody used is thrown away. Show it with `DiscardDialog`. */
export const useDiscardGuard = () => {
  const [isUnused, setIsUnused] = useState(false)
  /** What to do once the user agrees to lose the result. */
  const [pending, setPending] = useState<(() => void) | null>(null)

  /** Where the focus was when the question came up. */
  const asker = useRef<Element | null>(null)

  /** Runs what throws the result away, at once or after asking. */
  const leave = (action: () => void) => {
    if (!isUnused) {
      action()
      return
    }
    asker.current = document.activeElement
    setPending(() => action)
  }

  const keep = () => setPending(null)

  const discard = () => {
    setPending(null)
    setIsUnused(false)
    pending?.()
  }

  const returnFocus = () => {
    const previous = asker.current
    const isGone = !previous?.isConnected || previous === document.body
    // A click beside the dialog or a discarded result leaves nothing to return to but the dialog.
    const target = isGone ? document.querySelector('[role="dialog"]') : previous
    if (target instanceof HTMLElement) target.focus()
  }

  return {
    isAsking: pending !== null,
    /** A new result is there. */
    markUnused: () => setIsUnused(true),
    /** It was downloaded, saved or sent to translate. */
    markUsed: () => setIsUnused(false),
    leave,
    keep,
    discard,
    returnFocus,
  }
}

export type DiscardGuard = ReturnType<typeof useDiscardGuard>
