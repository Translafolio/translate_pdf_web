import { useBlocker } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useSession } from '../../../shared/stores/useSession'

/**
 * Asks before a result that nobody used is thrown away, by the page itself or
 * by leaving it. Show it with `DiscardDialog`; closing the tab asks through
 * the browser.
 */
export const useDiscardGuard = () => {
  /** Read only by handlers: a result can be used and the page left in the same step. */
  const isUnused = useRef(false)
  /** What to do once the user agrees to lose the result. */
  const [pending, setPending] = useState<(() => void) | null>(null)

  /** Where the focus was when the question came up. */
  const asker = useRef<Element | null>(null)

  const navigation = useBlocker({
    shouldBlockFn: ({ current, next }) => {
      // Without a session there is nothing to stay for.
      const isSignedIn = useSession.getState().session !== null
      if (!isUnused.current || !isSignedIn || current.pathname === next.pathname) return false
      asker.current = document.activeElement
      return true
    },
    enableBeforeUnload: () => isUnused.current,
    withResolver: true,
  })

  /** Runs what throws the result away, at once or after asking. */
  const leave = (action: () => void) => {
    if (!isUnused.current) {
      action()
      return
    }
    asker.current = document.activeElement
    setPending(() => action)
  }

  const keep = () => {
    setPending(null)
    navigation.reset?.()
  }

  const discard = () => {
    setPending(null)
    isUnused.current = false
    pending?.()
    navigation.proceed?.()
  }

  const returnFocus = () => {
    const previous = asker.current
    const isGone = !previous?.isConnected || previous === document.body
    // A click beside the dialog or a discarded result leaves nothing to return to but the dialog.
    const target = isGone ? document.querySelector('[role="dialog"]') : previous
    if (target instanceof HTMLElement) target.focus()
  }

  return {
    isAsking: pending !== null || navigation.status === 'blocked',
    /** A new result is there. */
    markUnused: () => {
      isUnused.current = true
    },
    /** It was downloaded, saved or sent to translate. */
    markUsed: () => {
      isUnused.current = false
    },
    leave,
    keep,
    discard,
    returnFocus,
  }
}

export type DiscardGuard = ReturnType<typeof useDiscardGuard>
