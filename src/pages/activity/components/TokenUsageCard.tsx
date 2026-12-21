import Chip from '../../../shared/components/ui/Chip'
import { formatCount } from '../../../shared/utils/format'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import { TOKEN_USAGE_PREVIEW } from '../constants/tokenUsagePreview'
import styles from '../ActivityPage.module.css'

const max = Math.max(...TOKEN_USAGE_PREVIEW.map((row) => row.tokens))

/** Tokens per step by model, with sample numbers until the API reports them (mock). */
const TokenUsageCard = () => (
  <section className={styles.card} aria-labelledby="token-usage">
    <header className={styles.cardHeader}>
      <div className={styles.cardTitle}>
        <h2 id="token-usage">{ACTIVITY_COPY.tokenUsage}</h2>
        <Chip tone="info" size="sm">
          {ACTIVITY_COPY.preview}
        </Chip>
      </div>
      <p className={styles.muted}>{ACTIVITY_COPY.tokenUsageText}</p>
    </header>
    <table className={styles.usage}>
      <caption className="visually-hidden">{ACTIVITY_COPY.tokenUsage}</caption>
      <thead>
        <tr>
          <th scope="col">{ACTIVITY_COPY.step}</th>
          <th scope="col">{ACTIVITY_COPY.model}</th>
          <th scope="col">{ACTIVITY_COPY.tokens}</th>
        </tr>
      </thead>
      <tbody>
        {TOKEN_USAGE_PREVIEW.map((row) => (
          <tr key={row.id}>
            <th scope="row">{row.step}</th>
            <td className={styles.muted}>{row.model}</td>
            <td>
              <span className={styles.usageBar}>
                <span style={{ width: `${(row.tokens / max) * 100}%` }} aria-hidden="true" />
              </span>
              {formatCount(row.tokens)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
)

export default TokenUsageCard
