import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useStorageUsage } from '../../../shared/hooks/useFiles'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { formatBytes, formatCount } from '../../../shared/utils/format'
import { STORAGE_COPY } from '../constants/storageCopy'
import styles from '../StoragePage.styles'

const SKELETON_HEIGHT = 132

/** The quota as a bar, with what fills it. */
const StorageSummary = () => {
  const usage = useStorageUsage()

  if (usage.isPending) return <Skeleton height={SKELETON_HEIGHT} radius="var(--chakra-radii-lg)" />
  if (usage.error) {
    return (
      <InlineAlert error={usage.error} tone="danger" title={STORAGE_COPY.usageFailed}>
        {errorMessage(usage.error)}
      </InlineAlert>
    )
  }
  const { data } = usage
  const originalBytes = data.used_bytes - data.edited_bytes - data.extracted_bytes
  const share = data.max_bytes > 0 ? Math.min(data.used_bytes / data.max_bytes, 1) : 0
  const stats = [
    {
      label: STORAGE_COPY.documents,
      value: STORAGE_COPY.documentsOf(formatCount(data.file_count), formatCount(data.max_files)),
    },
    { label: STORAGE_COPY.pages, value: formatCount(data.page_count) },
    { label: STORAGE_COPY.originals, value: formatBytes(originalBytes) },
    { label: STORAGE_COPY.edited, value: formatBytes(data.edited_bytes) },
    { label: STORAGE_COPY.extracted, value: formatBytes(data.extracted_bytes) },
  ]

  return (
    <section className={styles.summary} aria-labelledby="storage-usage">
      <div className={styles.usageHead}>
        <h2 id="storage-usage" className={styles.usageTitle}>
          {STORAGE_COPY.usage}
        </h2>
        <span className={styles.usageValue}>
          {STORAGE_COPY.usageOf(formatBytes(data.used_bytes), formatBytes(data.max_bytes))}
        </span>
      </div>
      <meter
        className={styles.meter}
        aria-label={STORAGE_COPY.usageLabel}
        min={0}
        max={data.max_bytes}
        low={data.max_bytes * 0.75}
        high={data.max_bytes * 0.9}
        optimum={0}
        value={data.used_bytes}
        data-level={share >= 0.9 ? 'high' : undefined}
      />
      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default StorageSummary
