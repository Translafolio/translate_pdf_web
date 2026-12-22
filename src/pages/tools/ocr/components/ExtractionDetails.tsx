import { Link } from '@tanstack/react-router'
import { buttonClasses } from '../../../../shared/components/ui/buttonClasses'
import Panel from '../../../../shared/components/ui/Panel'
import { useNow } from '../../../../shared/hooks/useNow'
import { useLanguages } from '../../../../shared/hooks/useTranslateReferenceData'
import type { TextExtraction } from '../../../../shared/models/api'
import { formatDateTime, formatDuration, formatRelativeTime } from '../../../../shared/utils/format'
import { formatPageList } from '../../../../shared/utils/formatPageList'
import { optionLabels } from '../../../../shared/utils/runs/optionLabels'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'

export type ExtractionDetailsProps = {
  extraction: TextExtraction
  /** Pages of the document, once it is loaded. */
  pageCount: number | null
}

const tookText = ({ started_at, finished_at }: TextExtraction) =>
  started_at && finished_at ? formatDuration(Date.parse(finished_at) - Date.parse(started_at)) : null

/** What was read and how: pages, engine, language and what came from the cache. */
const ExtractionDetails = ({ extraction, pageCount }: ExtractionDetailsProps) => {
  const languages = useLanguages()
  const now = useNow()
  const { options, model, status, cached_pages, created_at } = extraction
  const labels = optionLabels(options)
  const language = languages.data?.find((candidate) => candidate.code === options.language)?.name ?? options.language
  const took = tookText(extraction)
  return (
    <Panel title={EXTRACTION_COPY.details}>
      <dl className={styles.properties}>
        <dt>{EXTRACTION_COPY.pagesRead}</dt>
        <dd>{options.pages?.length ? formatPageList(options.pages) : EXTRACTION_COPY.allPages(pageCount)}</dd>
        <dt>{EXTRACTION_COPY.cached}</dt>
        <dd>{EXTRACTION_COPY.cachedOf(cached_pages)}</dd>
        <dt>{EXTRACTION_COPY.engine}</dt>
        <dd>{labels.ocrEngine}</dd>
        {model ? (
          <>
            <dt>{EXTRACTION_COPY.model}</dt>
            <dd>{model}</dd>
          </>
        ) : null}
        <dt>{EXTRACTION_COPY.language}</dt>
        <dd>{language}</dd>
        <dt>{EXTRACTION_COPY.documentType}</dt>
        <dd>{labels.documentType}</dd>
        <dt>{EXTRACTION_COPY.quality}</dt>
        <dd>{labels.ocrQuality}</dd>
        <dt>{EXTRACTION_COPY.earlierResults}</dt>
        <dd>{options.no_cache ? EXTRACTION_COPY.cacheOff : EXTRACTION_COPY.cacheAllowed}</dd>
        <dt>{EXTRACTION_COPY.started}</dt>
        <dd>
          <time dateTime={created_at} title={formatDateTime(created_at)}>
            {formatRelativeTime(created_at, now)}
          </time>
        </dd>
        {took ? (
          <>
            <dt>{EXTRACTION_COPY.took}</dt>
            <dd>{took}</dd>
          </>
        ) : null}
      </dl>
      {status === 'completed' ? (
        <Link to="/tools/ocr" search={{ file: extraction.file_id }} className={buttonClasses({ size: 'sm' })}>
          {EXTRACTION_COPY.otherSettings}
        </Link>
      ) : null}
    </Panel>
  )
}

export default ExtractionDetails
