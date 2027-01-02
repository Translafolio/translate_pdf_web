import { Copy, Download } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import type { TextExtraction } from '../../../../shared/models/api'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.styles'
import { useExtractedPages } from '../hooks/useExtractedPages'
import { useExtractionText } from '../hooks/useExtractionText'
import ExtractedPageText from './ExtractedPageText'
import MorePages from './MorePages'

const SKELETON_HEIGHTS = [160, 220, 190]

export type ExtractedTextProps = {
  extraction: TextExtraction
  /** Names the downloaded file. */
  documentName: string
}

/** The text page by page, more of it as the user scrolls, with ways to take it along. */
const ExtractedText = ({ extraction, documentName }: ExtractedTextProps) => {
  const loaded = useExtractedPages(extraction.id)
  const text = useExtractionText(extraction.id)
  const pages = loaded.data?.pages.flat() ?? []

  return (
    <section className={styles.text} aria-labelledby="extracted-text">
      <header className={styles.textHeader}>
        <h2 id="extracted-text">{EXTRACTION_COPY.text}</h2>
        <div className={styles.textActions}>
          <Button
            size="sm"
            leadingIcon={<Copy />}
            loading={text.busy === 'copy'}
            onClick={() => void text.copyAll()}
          >
            {text.copied === 'all' ? EXTRACTION_COPY.copied : EXTRACTION_COPY.copyAll}
          </Button>
          <Button
            size="sm"
            leadingIcon={<Download />}
            loading={text.busy === 'download'}
            onClick={() => void text.download(documentName)}
          >
            {EXTRACTION_COPY.download}
          </Button>
        </div>
      </header>
      <p role="status" className="visually-hidden">
        {text.copied === null ? null : EXTRACTION_COPY.copied}
      </p>
      {text.failure ? (
        <InlineAlert tone="danger" title={text.failure.title} details={text.failure.details}>
          {text.failure.message}
        </InlineAlert>
      ) : null}
      {pages.map((page) => (
        <ExtractedPageText
          key={page.page}
          page={page}
          copied={text.copied === page.page}
          onCopy={() => void text.copyPage(page.page, page.text)}
        />
      ))}
      {loaded.isPending
        ? SKELETON_HEIGHTS.map((height) => <Skeleton key={height} height={height} radius="var(--chakra-radii-md)" />)
        : null}
      {loaded.error ? (
        <InlineAlert
          error={loaded.error}
          tone="danger"
          title={EXTRACTION_COPY.textFailed}
          action={
            <Button size="sm" onClick={() => void (loaded.data ? loaded.fetchNextPage() : loaded.refetch())}>
              {EXTRACTION_COPY.retry}
            </Button>
          }
        >
          {errorMessage(loaded.error)}
        </InlineAlert>
      ) : null}
      {loaded.hasNextPage && !loaded.error ? (
        <MorePages
          shown={pages.length}
          total={extraction.total_pages}
          loading={loaded.isFetchingNextPage}
          onMore={() => void loaded.fetchNextPage()}
        />
      ) : null}
    </section>
  )
}

export default ExtractedText
