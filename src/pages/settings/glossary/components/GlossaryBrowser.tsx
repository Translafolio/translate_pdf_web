import { useState } from 'react'
import { GLOSSARY_COPY } from '../constants/glossaryCopy'
import styles from '../GlossarySettingsPage.module.css'
import SeriesList from './SeriesList'
import TermList from './TermList'

/** What every account of the server saved: the series, and the terms of the chosen one. */
const GlossaryBrowser = () => {
  const [series, setSeries] = useState<string | null>(null)
  return (
    <section className={styles.card} aria-labelledby="glossary-browser-title">
      <header>
        <h2 id="glossary-browser-title">{GLOSSARY_COPY.browserTitle}</h2>
        <p className={styles.muted}>{GLOSSARY_COPY.browserText}</p>
      </header>
      <div className={styles.browserColumns}>
        <SeriesList selected={series} onSelect={setSeries} />
        {series === null ? (
          <div className={styles.browserGroup}>
            <h3>{GLOSSARY_COPY.terms}</h3>
            <p className={styles.muted}>{GLOSSARY_COPY.chooseSeries}</p>
          </div>
        ) : (
          <TermList key={series} series={series} />
        )}
      </div>
    </section>
  )
}

export default GlossaryBrowser
