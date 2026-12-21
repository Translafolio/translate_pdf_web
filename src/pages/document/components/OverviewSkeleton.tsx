import Skeleton from '../../../shared/components/ui/Skeleton'
import styles from '../DocumentOverviewPage.module.css'

/** The overview's shape while the file loads. */
const OverviewSkeleton = () => (
  <div className={styles.summary} aria-busy="true">
    <div className={styles.blockSkeletons}>
      <Skeleton height={20} width="60%" />
      <Skeleton height={20} width="45%" />
      <Skeleton height={20} width="50%" />
      <Skeleton height={20} width="40%" />
    </div>
    <Skeleton height={280} radius="var(--radius-lg)" />
  </div>
)

export default OverviewSkeleton
