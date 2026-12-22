import Switch from '../../../shared/components/ui/Switch'
import { formatPageList } from '../../../shared/utils/formatPageList'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

export type PartialRunBarProps = {
  translated: number[]
  pageCount: number
  showAll: boolean
  onShowAllChange: (showAll: boolean) => void
}

/** Which pages a run of some pages translated, and a switch to show the others too. */
const PartialRunBar = ({ translated, pageCount, showAll, onShowAllChange }: PartialRunBarProps) => (
  <div className={styles.partialBar}>
    <span>
      <strong>{WORKSPACE_COPY.translatedCount(translated.length, pageCount)}</strong> · {formatPageList(translated)}
    </span>
    <Switch label={WORKSPACE_COPY.showUntranslated} checked={showAll} onCheckedChange={onShowAllChange} />
  </div>
)

export default PartialRunBar
