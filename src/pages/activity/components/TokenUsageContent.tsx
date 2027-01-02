import PagedList from '../../../shared/components/ui/PagedList'
import { Cpu } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { TokenUsage } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { sumTokenUsage, unreportedNote } from '../../../shared/utils/runs/tokenUsage'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import { HISTORY_DAYS } from '../hooks/useRunHistory'
import styles from '../ActivityPage.styles'
import TokenUsageTable from './TokenUsageTable'

const SKELETON_ROWS = ['first', 'second', 'third']
const SKELETON_ROW_HEIGHT = 44

export type TokenUsageContentProps = {
  usage: TokenUsage[] | undefined
  isPending: boolean
  error: Error | null
  onRetry: () => void
}

/** Loading, error, empty and table states of the token usage card. */
const TokenUsageContent = ({ usage, isPending, error, onRetry }: TokenUsageContentProps) => {
  if (isPending) {
    return (
      <div className={styles.usageSkeleton} aria-busy="true" aria-label={ACTIVITY_COPY.tokenUsage}>
        {SKELETON_ROWS.map((row) => (
          <Skeleton key={row} height={SKELETON_ROW_HEIGHT} radius="var(--chakra-radii-sm)" />
        ))}
      </div>
    )
  }
  if (!usage) {
    return (
      <InlineAlert
        error={error}
        tone="danger"
        title={ACTIVITY_COPY.tokenFailed}
        action={
          <Button size="sm" onClick={onRetry}>
            {ACTIVITY_COPY.retry}
          </Button>
        }
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (usage.length === 0) {
    return (
      <EmptyState
        icon={<Cpu />}
        title={ACTIVITY_COPY.tokenEmpty(HISTORY_DAYS)}
        description={ACTIVITY_COPY.tokenEmptyText}
      />
    )
  }
  const note = unreportedNote(sumTokenUsage(usage))
  return (
    <>
      <PagedList items={usage} label="Token usage">
        {(visible) => <TokenUsageTable usage={visible} />}
      </PagedList>
      {note ? <p className={styles.muted}>{note}</p> : null}
    </>
  )
}

export default TokenUsageContent
