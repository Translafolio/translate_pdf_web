import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import SearchField from '../../../../shared/components/ui/SearchField'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { useSeriesPages } from '../../../../shared/hooks/useSeries'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { GLOSSARY_COPY } from '../constants/glossaryCopy'
import styles from '../GlossarySettingsPage.module.css'

export type SeriesListProps = {
  selected: string | null
  onSelect: (title: string) => void
}

/** Every registered series; choosing one shows its terms. */
const SeriesList = ({ selected, onSelect }: SeriesListProps) => {
  const [text, setText] = useState('')
  const pages = useSeriesPages(text)
  const series = pages.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className={styles.browserGroup}>
      <h3>{GLOSSARY_COPY.browseSeries}</h3>
      <SearchField
        label={GLOSSARY_COPY.searchSeries}
        placeholder={GLOSSARY_COPY.searchSeries}
        maxLength={255}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {pages.isPending ? <Skeleton height={120} radius="var(--radius-md)" /> : null}
      {pages.isError ? (
        <InlineAlert
          tone="danger"
          title={GLOSSARY_COPY.seriesFailed}
          action={
            <Button size="sm" onClick={() => void pages.refetch()}>
              {GLOSSARY_COPY.retry}
            </Button>
          }
        >
          {errorMessage(pages.error)}
        </InlineAlert>
      ) : null}
      {pages.isSuccess && series.length === 0 ? (
        <p className={styles.muted}>{text.trim() ? GLOSSARY_COPY.noSeriesFound : GLOSSARY_COPY.noSeries}</p>
      ) : null}
      <ul className={styles.browserList}>
        {series.map(({ title, aliases, term_count: count }) => (
          <li key={title}>
            <button
              type="button"
              className={styles.seriesButton}
              aria-pressed={title === selected}
              onClick={() => onSelect(title)}
            >
              <span className={styles.entryText}>
                <strong>{title}</strong>
                {aliases.length > 0 ? <span className={styles.muted}>{aliases.join(' · ')}</span> : null}
              </span>
              <span className={styles.muted}>{GLOSSARY_COPY.termCount(count)}</span>
            </button>
          </li>
        ))}
      </ul>
      {pages.hasNextPage ? (
        <Button size="sm" variant="ghost" loading={pages.isFetchingNextPage} onClick={() => void pages.fetchNextPage()}>
          {GLOSSARY_COPY.showMore}
        </Button>
      ) : null}
    </div>
  )
}

export default SeriesList
