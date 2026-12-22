import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import { MODEL_STEP_LABELS } from '../../../shared/constants/modelLabels'
import { providerLabel } from '../../../shared/constants/providers'
import type { TokenUsage } from '../../../shared/models/api'
import { formatCount } from '../../../shared/utils/format'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import styles from '../ActivityPage.module.css'

const totalOf = (row: TokenUsage) => row.prompt_tokens + row.completion_tokens

/** `largest` is the total that fills a whole bar. */
const buildColumns = (largest: number): TableColumn<TokenUsage>[] => [
  { id: 'step', header: ACTIVITY_COPY.step, primary: true, cell: (row) => MODEL_STEP_LABELS[row.step] },
  {
    id: 'model',
    header: ACTIVITY_COPY.model,
    cell: (row) => (
      <span className={styles.usageModel}>
        {row.model}
        <span className={styles.usageProvider}>{providerLabel(row.provider)}</span>
      </span>
    ),
  },
  { id: 'calls', header: ACTIVITY_COPY.calls, align: 'end', cell: (row) => formatCount(row.calls) },
  { id: 'prompt', header: ACTIVITY_COPY.promptTokens, align: 'end', cell: (row) => formatCount(row.prompt_tokens) },
  {
    id: 'completion',
    header: ACTIVITY_COPY.completionTokens,
    align: 'end',
    cell: (row) => formatCount(row.completion_tokens),
  },
  {
    id: 'total',
    header: ACTIVITY_COPY.totalTokens,
    align: 'end',
    cell: (row) => (
      <span className={styles.usageTotal}>
        <span className={styles.usageBar} aria-hidden="true">
          <span style={{ width: `${(totalOf(row) / largest) * 100}%` }} />
        </span>
        <span className={styles.usageNumber}>{formatCount(totalOf(row))}</span>
      </span>
    ),
  },
]

/** A row per step and model, with a bar that compares their totals. */
const TokenUsageTable = ({ usage }: { usage: TokenUsage[] }) => (
  <Table
    caption={ACTIVITY_COPY.tokenUsage}
    columns={buildColumns(Math.max(...usage.map(totalOf), 1))}
    rows={usage}
    getRowKey={(row) => `${row.step}:${row.provider}:${row.model}`}
  />
)

export default TokenUsageTable
