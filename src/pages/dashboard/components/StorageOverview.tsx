import { Link } from '@tanstack/react-router'
import Gauge, { type GaugeSegment } from '../../../shared/components/ui/Gauge'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Panel from '../../../shared/components/ui/Panel'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useStorageUsage } from '../../../shared/hooks/useFiles'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { formatBytes, formatCount } from '../../../shared/utils/format'
import { DASHBOARD_COPY } from '../constants/dashboardCopy'
import styles from '../DashboardPage.styles'
import { storageGroups, storageWarnings } from '../utils/storage'

const SKELETON_HEIGHT = 220

const COLORS = {
  translated: 'var(--chakra-colors-color-palette-solid)',
  inProgress: 'var(--chakra-colors-orange-solid)',
  original: 'var(--chakra-colors-color-palette-muted)',
  extracted: 'var(--chakra-colors-color-palette-fg)',
} as const

const LABELS = {
  translated: DASHBOARD_COPY.storageTranslated,
  inProgress: DASHBOARD_COPY.storageInProgress,
  original: DASHBOARD_COPY.storageOriginal,
  extracted: DASHBOARD_COPY.storageExtracted,
} as const

/** Space used against the quota, by translation status (image 5; PLAN.md §6.4.4). */
const StorageOverview = () => {
  const usage = useStorageUsage()

  if (usage.isPending) {
    return (
      <Panel title={DASHBOARD_COPY.storage}>
        <div aria-busy="true">
          <Skeleton height={SKELETON_HEIGHT} radius="8px" />
        </div>
      </Panel>
    )
  }
  if (usage.error) {
    return (
      <Panel title={DASHBOARD_COPY.storage}>
        <InlineAlert error={usage.error} tone="danger" title={DASHBOARD_COPY.storageFailed}>
          {errorMessage(usage.error)}
        </InlineAlert>
      </Panel>
    )
  }
  const { data } = usage
  const segments: GaugeSegment[] = storageGroups(data).map(({ id, bytes }) => ({
    id,
    label: LABELS[id],
    color: COLORS[id],
    value: bytes,
    display: formatBytes(bytes),
  }))
  const warnings = storageWarnings(data)

  return (
    <Panel
      title={DASHBOARD_COPY.storage}
      actions={
        <Link to="/storage" className={buttonClasses({ size: 'sm', variant: 'ghost' })}>
          {DASHBOARD_COPY.storageDetails}
        </Link>
      }
    >
      <Gauge
        segments={segments}
        max={data.max_bytes}
        centerValue={formatBytes(data.used_bytes)}
        centerCaption={DASHBOARD_COPY.storageCaption(formatBytes(data.max_bytes), data.file_count)}
      />
      {warnings.bytes ? <p className={styles.note}>{DASHBOARD_COPY.storageFull}</p> : null}
      {warnings.files ? (
        <p className={styles.note}>{DASHBOARD_COPY.storageFilesFull(formatCount(data.max_files))}</p>
      ) : null}
    </Panel>
  )
}

export default StorageOverview
