import type { TextExtraction } from '../../../../shared/models/api'
import { followEvents } from '../../../../shared/utils/runs/followEvents'
import { applyExtractionEvent, blankExtraction, isExtractionSettled } from './extractionEvents'
import { readExtraction } from './readExtraction'

export type FollowExtractionOptions = {
  initial: TextExtraction
  onExtraction: (extraction: TextExtraction) => void
  /** It no longer exists, such as when its document was deleted. */
  onGone: () => void
}

/** Follows a text extraction live until it settles. Returns a function that stops following. */
export const followExtraction = ({ initial, onExtraction, onGone }: FollowExtractionOptions): (() => void) =>
  followEvents({
    streamPath: `/text-extractions/${encodeURIComponent(initial.id)}/events/stream`,
    initial: blankExtraction(initial),
    applyEvent: applyExtractionEvent,
    read: (signal) => readExtraction(initial.id, signal),
    isSettled: isExtractionSettled,
    isPassing: isExtractionSettled,
    onState: onExtraction,
    onGone,
  })
