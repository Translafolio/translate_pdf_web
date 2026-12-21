import PageHeader from '../../../shared/components/layout/PageHeader'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import SavedGlossaryCard from './components/SavedGlossaryCard'
import SeriesForm from './components/SeriesForm'
import TermForm from './components/TermForm'
import { GLOSSARY_COPY } from './constants/glossaryCopy'
import { useSavedGlossary } from './hooks/useSavedGlossary'
import styles from './GlossarySettingsPage.module.css'

/** Add series and glossary terms through the real API (PLAN.md §5.6). */
const GlossarySettingsPage = () => {
  const saved = useSavedGlossary()
  return (
    <div className={styles.page}>
      <PageHeader title={GLOSSARY_COPY.title} description={GLOSSARY_COPY.description} />
      <InlineAlert tone="info" title={GLOSSARY_COPY.sharedTitle}>
        {GLOSSARY_COPY.sharedNote}
      </InlineAlert>
      <div className={styles.columns}>
        <SeriesForm />
        <TermForm knownSeries={saved.series} />
      </div>
      <SavedGlossaryCard saved={saved} />
    </div>
  )
}

export default GlossarySettingsPage
