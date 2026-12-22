import { useEffect, useEffectEvent, useRef } from 'react'
import Button from '../../../../shared/components/ui/Button'
import { useNearViewport } from '../../../../shared/hooks/useNearViewport'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'

export type MorePagesProps = {
  shown: number
  total: number | null
  loading: boolean
  onMore: () => void
}

/** The end of the loaded pages: scrolling to it loads the next ones, and so does its button. */
const MorePages = ({ shown, total, loading, onMore }: MorePagesProps) => {
  const row = useRef<HTMLDivElement>(null)
  const near = useNearViewport(row)
  const loadMore = useEffectEvent(onMore)

  // Also runs after each load: short pages can leave the end on the screen.
  useEffect(() => {
    if (near && !loading) loadMore()
  }, [near, loading])

  return (
    <div ref={row} className={styles.more}>
      <Button size="sm" loading={loading} onClick={onMore}>
        {EXTRACTION_COPY.more}
      </Button>
      {total === null ? null : <span className={styles.muted}>{EXTRACTION_COPY.shown(shown, total)}</span>}
    </div>
  )
}

export default MorePages
