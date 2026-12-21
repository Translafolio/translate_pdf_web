import Chip from '../../../../shared/components/ui/Chip'
import { GLOSSARY_COPY, TERM_KINDS } from '../constants/glossaryCopy'
import type { SavedGlossary } from '../models/savedGlossary'
import styles from '../GlossarySettingsPage.module.css'

const KIND_LABELS = new Map<string, string>(TERM_KINDS.map(({ value, label }) => [value, label]))

/** What this browser saved, since the API cannot list the shared glossary. */
const SavedGlossaryCard = ({ saved }: { saved: SavedGlossary }) => (
  <section className={styles.card} aria-labelledby="saved-glossary-title">
    <header>
      <h2 id="saved-glossary-title">{GLOSSARY_COPY.savedTitle}</h2>
      <p className={styles.muted}>{GLOSSARY_COPY.savedText}</p>
    </header>
    <div className={styles.savedColumns}>
      <div className={styles.savedGroup}>
        <h3>{GLOSSARY_COPY.savedSeries}</h3>
        {saved.series.length === 0 ? <p className={styles.muted}>{GLOSSARY_COPY.savedSeriesEmpty}</p> : null}
        <ul className={styles.savedList}>
          {saved.series.map((entry) => (
            <li key={entry.title}>{entry.title}</li>
          ))}
        </ul>
      </div>
      <div className={styles.savedGroup}>
        <h3>{GLOSSARY_COPY.savedTerms}</h3>
        {saved.terms.length === 0 ? <p className={styles.muted}>{GLOSSARY_COPY.savedTermsEmpty}</p> : null}
        <ul className={styles.savedList}>
          {saved.terms.map((entry) => (
            <li key={`${entry.series}\u0000${entry.term}`} className={styles.savedTerm}>
              <span className={styles.savedTermText}>
                <strong>{entry.term}</strong>
                <span className={styles.muted}>{GLOSSARY_COPY.savedTermMeta(entry.series, entry.languages.length)}</span>
              </span>
              <Chip size="sm">{KIND_LABELS.get(entry.kind) ?? entry.kind}</Chip>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

export default SavedGlossaryCard
