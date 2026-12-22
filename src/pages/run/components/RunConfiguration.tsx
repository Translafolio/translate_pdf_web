import Panel from '../../../shared/components/ui/Panel'
import type { Run } from '../../../shared/models/api'
import { formatPageList } from '../../../shared/utils/formatPageList'
import { optionLabels } from '../../../shared/utils/runs/optionLabels'
import { RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'

export type RunConfigurationProps = { run: Run; pageCount: number | null }

const cacheText = (run: Run) => {
  if (run.cache_hit) return RUN_COPY.cacheHit
  return run.options.no_cache ? RUN_COPY.cacheOff : RUN_COPY.cacheAllowed
}

/** Every option the run was started with. */
const RunConfiguration = ({ run, pageCount }: RunConfigurationProps) => {
  const labels = optionLabels(run.options)
  const { pages, series } = run.options
  return (
    <Panel title={RUN_COPY.configuration}>
      <dl className={styles.properties}>
        <dt>{RUN_COPY.pagesOption}</dt>
        <dd>{pages?.length ? formatPageList(pages) : RUN_COPY.allPages(pageCount)}</dd>
        <dt>{RUN_COPY.documentType}</dt>
        <dd>{labels.documentType}</dd>
        <dt>{RUN_COPY.ocrEngine}</dt>
        <dd>{labels.ocrEngine}</dd>
        <dt>{RUN_COPY.ocrQuality}</dt>
        <dd>{labels.ocrQuality}</dd>
        <dt>{RUN_COPY.series}</dt>
        <dd>{series ?? RUN_COPY.noSeries}</dd>
        <dt>{RUN_COPY.cache}</dt>
        <dd>{cacheText(run)}</dd>
        <dt>{RUN_COPY.runId}</dt>
        <dd className={styles.runId}>{run.id}</dd>
      </dl>
    </Panel>
  )
}

export default RunConfiguration
