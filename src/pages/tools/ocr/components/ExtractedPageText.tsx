import { Check, Copy } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import type { ExtractedPage } from '../../../../shared/models/api'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'

export type ExtractedPageTextProps = {
  page: ExtractedPage
  copied: boolean
  onCopy: () => void
}

/** The text of one page under its number, or a note that it has none. */
const ExtractedPageText = ({ page: { page, text }, copied, onCopy }: ExtractedPageTextProps) => {
  const headingId = `extracted-page-${page}`
  return (
    <section className={styles.textPage} aria-labelledby={headingId}>
      <header className={styles.textPageHeader}>
        <h3 id={headingId}>{EXTRACTION_COPY.page(page)}</h3>
        {text === '' ? null : (
          <Button
            size="sm"
            variant="ghost"
            leadingIcon={copied ? <Check /> : <Copy />}
            aria-label={EXTRACTION_COPY.copyPageLabel(page)}
            onClick={onCopy}
          >
            {copied ? EXTRACTION_COPY.copied : EXTRACTION_COPY.copyPage}
          </Button>
        )}
      </header>
      {text === '' ? (
        <p className={styles.muted}>{EXTRACTION_COPY.emptyPage}</p>
      ) : (
        <p className={styles.textBody} dir="auto">
          {text}
        </p>
      )}
    </section>
  )
}

export default ExtractedPageText
