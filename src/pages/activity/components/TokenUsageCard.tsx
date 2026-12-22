import { formatCount } from '../../../shared/utils/format'
import { sumTokenUsage } from '../../../shared/utils/runs/tokenUsage'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import { HISTORY_DAYS } from '../hooks/useRunHistory'
import { useTokenUsage } from '../hooks/useTokenUsage'
import styles from '../ActivityPage.module.css'
import TokenUsageContent from './TokenUsageContent'

/** Tokens per step and model over the last 30 days (PLAN.md §5.5). */
const TokenUsageCard = () => {
  const { data, isPending, error, refetch } = useTokenUsage(HISTORY_DAYS)
  return (
    <section className={styles.card} aria-labelledby="token-usage">
      <header className={styles.cardHeader}>
        <h2 id="token-usage">{ACTIVITY_COPY.tokenUsage}</h2>
        <p className={styles.muted}>
          {ACTIVITY_COPY.tokenUsageText(HISTORY_DAYS)}
          {data?.length ? ` ${ACTIVITY_COPY.tokenTotal(formatCount(sumTokenUsage(data).total))}.` : null}
        </p>
      </header>
      <TokenUsageContent usage={data} isPending={isPending} error={error} onRetry={() => void refetch()} />
    </section>
  )
}

export default TokenUsageCard
