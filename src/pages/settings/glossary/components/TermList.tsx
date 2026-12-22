import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import Chip from '../../../../shared/components/ui/Chip'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import SearchField from '../../../../shared/components/ui/SearchField'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { useGlossaryTermPages } from '../../../../shared/hooks/useSeries'
import { useLanguages } from '../../../../shared/hooks/useTranslateReferenceData'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { GLOSSARY_COPY, TERM_KINDS } from '../constants/glossaryCopy'
import styles from '../GlossarySettingsPage.module.css'

const KIND_LABELS = new Map<string, string>(TERM_KINDS.map(({ value, label }) => [value, label]))

/** The terms of one series, with the translation for each language. Mounted fresh for each series. */
const TermList = ({ series }: { series: string }) => {
  const [text, setText] = useState('')
  const pages = useGlossaryTermPages(series, text)
  const languages = useLanguages()
  const names = new Map(languages.data?.map(({ code, name }) => [code, name]))
  const languageName = (code: string) => names.get(code) ?? code
  const terms = pages.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className={styles.browserGroup}>
      <h3>{GLOSSARY_COPY.termsOf(series)}</h3>
      <SearchField
        label={GLOSSARY_COPY.searchTerms}
        placeholder={GLOSSARY_COPY.searchTerms}
        maxLength={255}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {pages.isPending ? <Skeleton height={120} radius="var(--radius-md)" /> : null}
      {pages.isError ? (
        <InlineAlert
          tone="danger"
          title={GLOSSARY_COPY.termsFailed}
          action={
            <Button size="sm" onClick={() => void pages.refetch()}>
              {GLOSSARY_COPY.retry}
            </Button>
          }
        >
          {errorMessage(pages.error)}
        </InlineAlert>
      ) : null}
      {pages.isSuccess && terms.length === 0 ? (
        <p className={styles.muted}>{text.trim() ? GLOSSARY_COPY.noTermsFound : GLOSSARY_COPY.noTerms}</p>
      ) : null}
      <ul className={styles.browserList}>
        {terms.map((term) => (
          <li key={`${term.source_language} ${term.source_term}`} className={styles.termEntry}>
            <div className={styles.termHead}>
              <span className={styles.entryText}>
                <strong>{term.source_term}</strong>
                <span className={styles.muted}>{languageName(term.source_language)}</span>
              </span>
              <Chip size="sm">{KIND_LABELS.get(term.kind) ?? term.kind}</Chip>
            </div>
            <dl className={styles.termTranslations}>
              {Object.entries(term.translations).map(([code, translation]) => (
                <div key={code}>
                  <dt>{languageName(code)}</dt>
                  <dd>{translation}</dd>
                </div>
              ))}
            </dl>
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

export default TermList
